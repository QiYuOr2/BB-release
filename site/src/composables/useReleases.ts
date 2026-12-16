import { computed, onMounted, ref } from 'vue';
import {
  FALLBACK_RELEASES,
  REPO_SLUG,
  type ReleaseEntry,
  type ReleaseSeries,
} from '../data/releases';

interface GitHubAsset {
  name: string;
  size: number;
  browser_download_url: string;
}

interface GitHubRelease {
  tag_name: string;
  name?: string;
  draft: boolean;
  prerelease: boolean;
  published_at: string;
  body?: string;
  assets?: GitHubAsset[];
}

const CACHE_KEY = 'bb-releases-cache-v3';
const CACHE_TTL_MS = 5 * 60 * 1000;

const releases = ref<ReleaseEntry[]>(FALLBACK_RELEASES);
let fetchedOnce = false;

function compareSemverDesc(a: string, b: string): number {
  const parse = (tag: string) =>
    tag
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

function inferSeries(tag: string): Exclude<ReleaseSeries, 'all'> {
  if (tag.startsWith('v0.1')) return 'v0.1';
  if (tag.startsWith('v0.2')) return 'v0.2';
  return 'v0.3';
}

function cleanInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .trim();
}

function stripTrailingColon(text: string): string {
  return text.replace(/[：:]\s*$/, '').trim();
}

function extractChangelogSection(body?: string): string {
  if (!body) return '';
  const lines = body.split(/\r?\n/);
  const headingIdx = lines.findIndex((l) =>
    /^#{2,3}\s*(更新内容|更新日志|What's Changed)/i.test(l.trim()),
  );
  const start = headingIdx >= 0 ? headingIdx + 1 : 0;
  const collected: string[] = [];
  for (let i = start; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (/^#{2,3}\s+/.test(trimmed)) break;
    collected.push(lines[i]);
  }
  return collected.join('\n');
}

function parseReleaseNotes(body?: string): { headline: string; highlights: string[] } {
  const section = extractChangelogSection(body);
  if (!section) return { headline: '', highlights: [] };

  const groups: { title: string; children: string[] }[] = [];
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
  const highlights: string[] = [];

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

function mapGitHubRelease(raw: GitHubRelease): ReleaseEntry {
  const existing = FALLBACK_RELEASES.find((r) => r.tag === raw.tag_name);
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
}

async function fetchLatestReleases() {
  if (fetchedOnce || typeof window === 'undefined') return;
  fetchedOnce = true;

  try {
    const cachedRaw = sessionStorage.getItem(CACHE_KEY);
    if (cachedRaw) {
      const cached = JSON.parse(cachedRaw) as { ts: number; data: ReleaseEntry[] };
      if (
        Date.now() - cached.ts < CACHE_TTL_MS &&
        Array.isArray(cached.data) &&
        cached.data.length
      ) {
        releases.value = cached.data;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases?per_page=30`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const rawList = (await res.json()) as GitHubRelease[];
    const mapped = rawList
      .filter((r) => !r.draft && !r.prerelease && r.tag_name)
      .map(mapGitHubRelease)
      .sort((a, b) => compareSemverDesc(a.tag, b.tag));
    if (mapped.length > 0) {
      releases.value = mapped;
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: mapped }));
      } catch {
        // ignore storage errors
      }
    }
  } catch {
    // keep SSG fallback data on network failure
  }
}

export function useReleases() {
  onMounted(() => {
    void fetchLatestReleases();
  });

  const latest = computed(() => releases.value[0] ?? FALLBACK_RELEASES[0]);
  const latestVersion = computed(() => latest.value.tag);
  const latestInstallerUrl = computed(() => latest.value.installerUrl);
  const latestInstallerName = computed(() => latest.value.installerName);
  const latestInstallerSizeMB = computed(() => latest.value.installerSizeMB);
  const latestInstallPs1Url = computed(
    () => `https://github.com/${REPO_SLUG}/releases/download/${latestVersion.value}/install.ps1`,
  );
  const latestInstallPs1Cmd = computed(() => `irm ${latestInstallPs1Url.value} | iex`);

  return {
    releases,
    latest,
    latestVersion,
    latestInstallerUrl,
    latestInstallerName,
    latestInstallerSizeMB,
    latestInstallPs1Url,
    latestInstallPs1Cmd,
  };
}
