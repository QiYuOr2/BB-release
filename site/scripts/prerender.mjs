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

async function main() {
  const siteUrl = normalizeSiteUrl(process.env.SITE_URL);
  const templatePath = path.join(distDir, 'index.html');
  const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

  const template = await fs.readFile(templatePath, 'utf-8');
  const { render, FAQS } = await import(pathToFileURL(ssrEntryPath).href);
  const appHtml = await render();

  let html = template.replace('<!--ssr-outlet-->', appHtml);
  html = html.replace('<!--faq-jsonld-->', buildFaqJsonLd(FAQS));
  html = html
    .replaceAll('https://bb.qiyuor2.me/', siteUrl)
    .replaceAll('https://qiyuor2.github.io/BB-release/', siteUrl);

  const latestVersion = await readLatestVersion();
  if (latestVersion) {
    html = html.replace(/"softwareVersion":\s*"[^"]+"/, `"softwareVersion": "${latestVersion}"`);
  }

  await fs.writeFile(templatePath, html, 'utf-8');
  await fs.writeFile(path.join(distDir, '404.html'), html, 'utf-8');

  const today = new Date().toISOString().slice(0, 10);
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${siteUrl}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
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
    `[prerender] Rendered static SEO HTML + FAQPage JSON-LD + sitemap.xml + robots.txt for ${siteUrl}`,
  );
}

main().catch((err) => {
  console.error('[prerender] Failed:', err);
  process.exit(1);
});
