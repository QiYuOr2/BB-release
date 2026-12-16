import { computed, onMounted, ref, type Ref } from 'vue';
import type { ThemeStyleId } from '../data/themes';

export type AnnouncementLevel = 'info' | 'brand' | 'live' | 'warn' | 'danger';

export interface AnnouncementMatch {
  minVersion?: string;
  maxVersion?: string;
  versions?: string[];
  startAt?: string;
  endAt?: string;
  deviceModes?: string[];
  gamePackages?: string[];
  themes?: string[];
  os?: string[];
  arch?: string[];
}

export interface AnnouncementItem {
  id: string;
  enabled?: boolean;
  priority?: number;
  level?: string;
  text: string;
  url?: string;
  dismissible?: boolean;
  match?: AnnouncementMatch;
}

interface AnnouncementFeed {
  version?: number;
  items?: AnnouncementItem[];
}

export interface ActiveSiteAnnouncement {
  id: string;
  level: AnnouncementLevel;
  text: string;
  linkHref: string;
  isExternalLink: boolean;
  dismissible: boolean;
}

const DISMISSED_STORAGE_KEY = 'bb-site-dismissed-announcements';
const FALLBACK_FEED_URL =
  'https://raw.githubusercontent.com/QiYuOr2/FBB-release/main/announcements.json';

const rawItems = ref<AnnouncementItem[]>([]);
const dismissedIds = ref<string[]>([]);
let fetchedOnce = false;

function normalizeVersion(v: string): string {
  return String(v || '')
    .trim()
    .replace(/^v/i, '')
    .split(/[-+]/)[0]
    .trim();
}

function parseSemver(v: string): [number, number, number] | null {
  const clean = normalizeVersion(v);
  if (!clean) return null;
  const parts = clean.split('.');
  if (parts.length === 0 || parts.length > 3) return null;
  const nums: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < parts.length; i++) {
    const n = Number(parts[i]);
    if (!Number.isInteger(n) || n < 0) return null;
    nums[i] = n;
  }
  return nums;
}

function compareSemver(a: string, b: string): number | null {
  const va = parseSemver(a);
  const vb = parseSemver(b);
  if (!va || !vb) return null;
  for (let i = 0; i < 3; i++) {
    if (va[i] < vb[i]) return -1;
    if (va[i] > vb[i]) return 1;
  }
  return 0;
}

function matchVersionList(actual: string, patterns: string[]): boolean {
  const norm = normalizeVersion(actual).toLowerCase();
  if (!norm) return false;
  return patterns.some((raw) => {
    const pat = normalizeVersion(raw).toLowerCase();
    if (!pat) return false;
    if (pat === '*' || pat === norm) return true;
    if (pat.endsWith('.*')) {
      return norm.startsWith(pat.slice(0, -1));
    }
    return false;
  });
}

function parseAnnouncementTime(raw: string, endOfDay: boolean): number | null {
  const text = raw.trim();
  if (!text) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const suffix = endOfDay ? 'T23:59:59+08:00' : 'T00:00:00+08:00';
    const ts = Date.parse(`${text}${suffix}`);
    return Number.isNaN(ts) ? null : ts;
  }
  if (/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}(:\d{2})?$/.test(text)) {
    const normalized = text.replace(/\s+/, 'T');
    const withSec = normalized.length === 16 ? `${normalized}:00` : normalized;
    const ts = Date.parse(`${withSec}+08:00`);
    return Number.isNaN(ts) ? null : ts;
  }
  const ts = Date.parse(text);
  return Number.isNaN(ts) ? null : ts;
}

function normalizeLevel(raw?: string): AnnouncementLevel {
  switch (String(raw || '').trim().toLowerCase()) {
    case 'brand':
      return 'brand';
    case 'live':
    case 'success':
      return 'live';
    case 'warn':
    case 'warning':
      return 'warn';
    case 'danger':
    case 'err':
    case 'error':
      return 'danger';
    default:
      return 'info';
  }
}

function resolveLink(rawUrl?: string): { linkHref: string; isExternalLink: boolean } {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return { linkHref: '', isExternalLink: false };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { linkHref: '', isExternalLink: false };
    }
    if (typeof window !== 'undefined') {
      const sameOrigin = parsed.origin === window.location.origin;
      const isOfficialHost =
        parsed.hostname === 'bb.qiyuor2.me' || parsed.hostname === 'qiyuor2.github.io';
      const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/';
      const isRootPath = cleanPath === '/' || cleanPath === '/FBB-release';
      if ((sameOrigin || isOfficialHost) && isRootPath) {
        if (parsed.hash) {
          return { linkHref: parsed.hash, isExternalLink: false };
        }
        return { linkHref: '', isExternalLink: false };
      }
    }
    return { linkHref: trimmed, isExternalLink: true };
  } catch {
    return { linkHref: '', isExternalLink: false };
  }
}

function matchesSiteContext(
  match: AnnouncementMatch | undefined,
  latestVersion: string,
  styleId: ThemeStyleId,
  nowMs: number,
): boolean {
  if (!match) return true;

  if (match.minVersion && match.minVersion.trim()) {
    const cmp = compareSemver(latestVersion, match.minVersion);
    if (cmp === null || cmp < 0) return false;
  }
  if (match.maxVersion && match.maxVersion.trim()) {
    const cmp = compareSemver(latestVersion, match.maxVersion);
    if (cmp === null || cmp > 0) return false;
  }
  if (match.versions && match.versions.length > 0) {
    if (!matchVersionList(latestVersion, match.versions)) return false;
  }
  if (match.startAt && match.startAt.trim()) {
    const startTs = parseAnnouncementTime(match.startAt, false);
    if (startTs === null || nowMs < startTs) return false;
  }
  if (match.endAt && match.endAt.trim()) {
    const endTs = parseAnnouncementTime(match.endAt, true);
    if (endTs === null || nowMs > endTs) return false;
  }
  if (match.themes && match.themes.length > 0) {
    const matchedTheme = match.themes.some(
      (t) => String(t || '').trim().toLowerCase() === styleId.toLowerCase(),
    );
    if (!matchedTheme) return false;
  }
  return true;
}

function loadDismissedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(DISMISSED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

function saveDismissedIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // ignore storage errors
  }
}

async function fetchFeed(): Promise<AnnouncementItem[]> {
  const localUrl = `${import.meta.env.BASE_URL}announcements.json`;
  for (const url of [localUrl, FALLBACK_FEED_URL]) {
    try {
      const resp = await fetch(url, {
        cache: 'no-cache',
        headers: { Accept: 'application/json' },
      });
      if (!resp.ok) continue;
      const data = (await resp.json()) as AnnouncementFeed;
      if (Array.isArray(data?.items)) {
        return data.items;
      }
    } catch {
      // try next endpoint
    }
  }
  return [];
}

export function useAnnouncement(latestVersion: Ref<string>, styleId: Ref<ThemeStyleId>) {
  onMounted(() => {
    dismissedIds.value = loadDismissedIds();
    if (fetchedOnce) return;
    fetchedOnce = true;
    void fetchFeed().then((items) => {
      rawItems.value = items;
    });
  });

  const activeAnnouncement = computed<ActiveSiteAnnouncement | null>(() => {
    const nowMs = Date.now();
    let best: AnnouncementItem | null = null;
    for (const item of rawItems.value) {
      if (item.enabled === false) continue;
      const text = String(item.text || '').trim();
      if (!text) continue;
      const id = String(item.id || '').trim();
      if (item.dismissible && id && dismissedIds.value.includes(id)) continue;
      if (!matchesSiteContext(item.match, latestVersion.value, styleId.value, nowMs)) continue;
      if (!best || (item.priority ?? 0) > (best.priority ?? 0)) {
        best = item;
      }
    }
    if (!best) return null;
    const { linkHref, isExternalLink } = resolveLink(best.url);
    return {
      id: String(best.id || '').trim(),
      level: normalizeLevel(best.level),
      text: String(best.text || '').trim(),
      linkHref,
      isExternalLink,
      dismissible: Boolean(best.dismissible),
    };
  });

  function dismissAnnouncement(id: string) {
    const clean = id.trim();
    if (!clean || dismissedIds.value.includes(clean)) return;
    dismissedIds.value = [...dismissedIds.value, clean];
    saveDismissedIds(dismissedIds.value);
  }

  return {
    activeAnnouncement,
    dismissAnnouncement,
  };
}
