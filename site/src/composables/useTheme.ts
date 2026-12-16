import { computed, onMounted, ref } from 'vue';
import { BB_THEMES, type ColorMode, type ThemeStyleId } from '../data/themes';

const styleId = ref<ThemeStyleId>('tactile');
const colorMode = ref<ColorMode>('light');

function applyDom(style: ThemeStyleId, mode: ColorMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.style = style;
  root.dataset.mode = mode;

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    const bgMap: Record<ThemeStyleId, Record<ColorMode, string>> = {
      tactile: { light: '#f7f7f7', dark: '#181818' },
      samurai: { light: '#ece6da', dark: '#181715' },
      extra: { light: '#edf1f7', dark: '#131b29' },
      fake: { light: '#f2f0ec', dark: '#161619' },
    };
    metaTheme.setAttribute('content', bgMap[style][mode]);
  }
}

export function useTheme() {
  const currentTheme = computed(
    () => BB_THEMES.find((t) => t.id === styleId.value) ?? BB_THEMES[0],
  );

  onMounted(() => {
    const root = document.documentElement;
    const initialStyle = root.dataset.style as ThemeStyleId | undefined;
    const initialMode = root.dataset.mode as ColorMode | undefined;
    if (
      initialStyle === 'tactile' ||
      initialStyle === 'samurai' ||
      initialStyle === 'extra' ||
      initialStyle === 'fake'
    ) {
      styleId.value = initialStyle;
    }
    if (initialMode === 'light' || initialMode === 'dark') {
      colorMode.value = initialMode;
    }
    applyDom(styleId.value, colorMode.value);
  });

  function switchTheme(nextStyle: ThemeStyleId, nextMode: ColorMode, event?: MouseEvent) {
    if (nextStyle === styleId.value && nextMode === colorMode.value) return;

    const commit = () => {
      styleId.value = nextStyle;
      colorMode.value = nextMode;
      applyDom(nextStyle, nextMode);
      try {
        localStorage.setItem('bb-site-style', nextStyle);
        localStorage.setItem('bb-site-mode', nextMode);
      } catch {
        // ignore storage errors in restricted environments
      }
    };

    if (typeof document === 'undefined') {
      commit();
      return;
    }

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const docWithVT = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!docWithVT.startViewTransition || reducedMotion) {
      commit();
      return;
    }

    const x = event ? event.clientX : window.innerWidth / 2;
    const y = event ? event.clientY : window.innerHeight / 2;
    const maxR = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const root = document.documentElement;
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${Math.ceil(maxR)}px`);

    docWithVT.startViewTransition(() => {
      commit();
    });
  }

  return {
    styleId,
    colorMode,
    currentTheme,
    setStyle: (next: ThemeStyleId, ev?: MouseEvent) => switchTheme(next, colorMode.value, ev),
    setMode: (next: ColorMode, ev?: MouseEvent) => switchTheme(styleId.value, next, ev),
    toggleMode: (ev?: MouseEvent) =>
      switchTheme(styleId.value, colorMode.value === 'light' ? 'dark' : 'light', ev),
  };
}
