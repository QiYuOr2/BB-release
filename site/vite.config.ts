import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vite-plus';

function normalizeBase(raw?: string): string {
  if (!raw || raw === '/') return '/';
  let base = raw.trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

const base = normalizeBase(process.env.BASE_PATH);

export default defineConfig({
  base,
  plugins: [vue()],
  build: {
    target: 'es2022',
    cssCodeSplit: false,
  },
  fmt: {
    singleQuote: true,
    semi: true,
    trailingComma: 'all',
  },
});
