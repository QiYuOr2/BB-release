import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/releases.json');
const REPO_SLUG = process.env.BB_RELEASE_REPO || 'QiYuOr2/BB-release';

function inferSeries(tag) {
  if (tag.startsWith('v0.1')) return 'v0.1';
  if (tag.startsWith('v0.2')) return 'v0.2';
  return 'v0.3';
}

function parseHighlights(body) {
  if (!body) return [];
  return body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-*•]\s+/.test(l))
    .map((l) => l.replace(/^[-*•]\s+/, '').replace(/`([^`]+)`/g, '$1'))
    .slice(0, 4);
}

async function readExisting() {
  try {
    const raw = await readFile(OUT_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function main() {
  const existingList = await readExisting();
  const existingByTag = new Map(existingList.map((r) => [r.tag, r]));

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent':
      'Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases?per_page=30`, {
      headers,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const rawList = await res.json();
    const mapped = rawList
      .filter((r) => !r.draft && !r.prerelease && r.tag_name)
      .map((raw) => {
        const existing = existingByTag.get(raw.tag_name);
        const assets = raw.assets ?? [];
        const installer = assets.find((a) => /^bb-setup-.*\.exe$/i.test(a.name));
        const hasDelta = assets.some((a) => a.name.endsWith('.delta'));
        const parsedHighlights = parseHighlights(raw.body);
        const highlights =
          parsedHighlights.length > 0 ? parsedHighlights : (existing?.highlights ?? []);

        const headline =
          existing?.headline ??
          (highlights[0]
            ? highlights[0].split(/[：:。；;]/)[0].slice(0, 40)
            : raw.name || raw.tag_name);

        const installerName =
          installer?.name ??
          existing?.installerName ??
          `bb-setup-${raw.tag_name.replace(/^v/, '')}-amd64.exe`;

        const installerUrl =
          installer?.browser_download_url ??
          existing?.installerUrl ??
          `https://github.com/${REPO_SLUG}/releases/download/${raw.tag_name}/${installerName}`;

        const installerSizeMB = installer
          ? `${(installer.size / (1024 * 1024)).toFixed(1)} MB`
          : (existing?.installerSizeMB ?? '11.9 MB');

        return {
          tag: raw.tag_name,
          date: (raw.published_at || '').slice(0, 10) || existing?.date || '',
          series: inferSeries(raw.tag_name),
          headline,
          installerName,
          installerUrl,
          installerSizeMB,
          hasDelta: hasDelta || Boolean(existing?.hasDelta),
          highlights,
        };
      });

    if (mapped.length > 0) {
      await writeFile(OUT_FILE, `${JSON.stringify(mapped, null, 2)}\n`, 'utf8');
      console.log(
        `[sync-releases] Synced ${mapped.length} releases from ${REPO_SLUG} (latest: ${mapped[0].tag})`,
      );
      return;
    }
  } catch (err) {
    console.warn(`[sync-releases] Falling back to committed releases.json (${err.message})`);
  }

  if (existingList.length === 0) {
    throw new Error('[sync-releases] No releases available and no fallback releases.json found');
  }
}

main();
