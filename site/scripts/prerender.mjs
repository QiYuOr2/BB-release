import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const releasesFile = path.join(rootDir, 'src/data/releases.json');

function normalizeSiteUrl(raw) {
  const fallback = 'https://bb.qiyuor2.me/';
  const val = (raw || fallback).trim();
  return val.endsWith('/') ? val : `${val}/`;
}

function normalizeBase(raw) {
  if (!raw || raw === '/') return '/';
  let base = raw.trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

async function readLatestVersion() {
  try {
    const raw = await fs.readFile(releasesFile, 'utf-8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed[0]?.tag) {
      return String(parsed[0].tag).replace(/^v/, '');
    }
  } catch {
    // ignore
  }
  return null;
}

function buildFaqJsonLd(faqs) {
  if (!Array.isArray(faqs)) return '';
  const entities = faqs
    .filter((item) => item && item.question && item.answer && item.question !== '免责声明')
    .map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    }));
  if (entities.length === 0) return '';
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: entities,
  };
  return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n    </script>`;
}

async function renderPageHtml({ template, render, FAQS, route, siteUrl, basePath, latestVersion }) {
  const appHtml = await render(route);
  let html = template.replace('<!--ssr-outlet-->', appHtml);
  html = html.replace('<!--faq-jsonld-->', route === 'home' ? buildFaqJsonLd(FAQS) : '');
  html = html
    .replaceAll('https://bb.qiyuor2.me/', siteUrl)
    .replaceAll('https://qiyuor2.github.io/BB-release/', siteUrl);

  if (latestVersion) {
    html = html.replace(/"softwareVersion":\s*"[^"]+"/, `"softwareVersion": "${latestVersion}"`);
  }

  if (route === 'design') {
    html = html
      .replace(
        '<title>FBB | FGO 脚本 / Windows 自动刷本工具</title>',
        '<title>FBB Design System | 视觉设计规范</title>',
      )
      .replace(
        `<link rel="canonical" href="${siteUrl}" />`,
        `<link rel="canonical" href="${siteUrl}design/" />`,
      )
      .replace('href="./logo.svg"', `href="${basePath}logo.svg"`);
  }

  return html;
}

async function main() {
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL);
  const basePath = normalizeBase(process.env.BASE_PATH);
  const templatePath = path.join(distDir, 'index.html');
  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

  const template = await fs.readFile(templatePath, 'utf-8');
  const { render, FAQS } = await import(pathToFileURL(ssrEntryPath).href);
  const latestVersion = await readLatestVersion();

  const homeHtml = await renderPageHtml({
    template,
    render,
    FAQS,
    route: 'home',
    siteUrl,
    basePath,
    latestVersion,
  });

  const designHtml = await renderPageHtml({
    template,
    render,
    FAQS,
    route: 'design',
    siteUrl,
    basePath,
    latestVersion,
  });

  await fs.writeFile(templatePath, homeHtml, 'utf-8');
  await fs.writeFile(path.join(distDir, '404.html'), homeHtml, 'utf-8');

  const designDir = path.join(distDir, 'design');
  await fs.mkdir(designDir, { recursive: true });
  await fs.writeFile(path.join(designDir, 'index.html'), designHtml, 'utf-8');

  const today = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${siteUrl}design/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
</urlset>
`;
  await fs.writeFile(path.join(distDir, 'sitemap.xml'), sitemap, 'utf-8');

  const robots = `User-agent: *
Allow: /

Sitemap: ${siteUrl}sitemap.xml
`;
  await fs.writeFile(path.join(distDir, 'robots.txt'), robots, 'utf-8');
  await fs.writeFile(path.join(distDir, '.nojekyll'), '', 'utf-8');

  await fs.rm(ssrDir, { recursive: true, force: true });
  console.log(
    `[prerender] Rendered static SEO HTML (/ & /design/) + FAQPage JSON-LD + sitemap.xml + robots.txt for ${siteUrl}`,
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
