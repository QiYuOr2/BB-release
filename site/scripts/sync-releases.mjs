import { copyFile, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, '../src/data/releases.json');
const REPO_SLUG = process.env.BB_RELEASE_REPO || 'QiYuOr2/FBB-release';

function compareSemverDesc(a, b) {
  const parse = (tag) =>
    String(tag || '')
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => Number.parseInt(n, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pb[i] || 0) - (pa[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

function inferSeries(tag) {
  if (tag.startsWith('v0.1')) return 'v0.1';
  if (tag.startsWith('v0.2')) return 'v0.2';
  return 'v0.3';
}

function cleanInlineMarkdown(text) {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function stripTrailingColon(text) {
  return text.replace(/[：:]\s*$/, '').trim();
}

function extractChangelogSection(body) {
  if (!body) return '';
  const lines = body.split(/\r?\n/);
  const headingIdx = lines.findIndex((l) =>
    /^#{2,3}\s*(更新内容|更新日志|What's Changed)/i.test(l.trim()),
  );
  const start = headingIdx >= 0 ? headingIdx + 1 : 0;
  const collected = [];
  for (let i = start; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (/^#{2,3}\s+/.test(trimmed)) break;
    collected.push(lines[i]);
  }
  return collected.join('\n');
}

function parseReleaseNotes(body) {
  const section = extractChangelogSection(body);
  if (!section) return { headline: '', highlights: [] };

  const groups = [];
  for (const rawLine of section.split(/\r?\n/)) {
    const topMatch = rawLine.match(/^[-*•]\s+(.+)$/);
    if (topMatch) {
      groups.push({
        title: cleanInlineMarkdown(topMatch[1]),
        children: [],
      });
      continue;
    }
    const subMatch = rawLine.match(/^\s+[-*•]\s+(.+)$/);
    if (subMatch) {
      const child = cleanInlineMarkdown(subMatch[1]);
      if (groups.length > 0) {
        groups[groups.length - 1].children.push(child);
      } else {
        groups.push({ title: child, children: [] });
      }
    }
  }

  if (groups.length === 0) return { headline: '', highlights: [] };

  const firstTitle = stripTrailingColon(groups[0].title);
  const headline = firstTitle.split(/[。；;]/)[0].slice(0, 64);
  const highlights = [];

  groups.forEach((group, idx) => {
    const cleanTitle = stripTrailingColon(group.title);
    if (group.children.length === 0) {
      if (idx === 0 && cleanTitle === headline && groups.length > 1) return;
      highlights.push(cleanTitle);
      return;
    }
    if (idx === 0) {
      for (const child of group.children) {
        highlights.push(child);
      }
    } else {
      highlights.push(`${cleanTitle}：${group.children[0]}`);
      for (let i = 1; i < group.children.length; i++) {
        highlights.push(group.children[i]);
      }
    }
  });

  return {
    headline,
    highlights: highlights.slice(0, 4),
  };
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
        const installer = assets.find((a) => /^f?bb-setup-.*\.exe$/i.test(a.name));
        const hasDelta = assets.some((a) => a.name.endsWith('.delta'));
        const parsed = parseReleaseNotes(raw.body);
        const highlights =
          parsed.highlights.length > 0 ? parsed.highlights : (existing?.highlights ?? []);

        const headline = parsed.headline || existing?.headline || raw.name || raw.tag_name;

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

    mapped.sort((a, b) => compareSemverDesc(a.tag, b.tag));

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

async function syncAnnouncements() {
  const src = path.resolve(__dirname, '../../announcements.json');
  const dst = path.resolve(__dirname, '../public/announcements.json');
  try {
    await copyFile(src, dst);
    console.log('[sync-releases] Copied announcements.json to site/public/announcements.json');
  } catch (err) {
    console.warn(`[sync-releases] Skipped announcements.json copy (${err.message})`);
  }
}

await syncAnnouncements();
main();
