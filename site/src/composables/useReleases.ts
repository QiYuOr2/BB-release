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

const CACHE_KEY = 'bb-releases-cache-v1';
const CACHE_TTL_MS = 5 * 60 * 1000;

const releases = ref<ReleaseEntry[]>(FALLBACK_RELEASES);
let fetchedOnce = false;

function inferSeries(tag: string): Exclude<ReleaseSeries, 'all'> {
  if (tag.startsWith('v0.1')) return 'v0.1';
  if (tag.startsWith('v0.2')) return 'v0.2';
  return 'v0.3';
}

function parseHighlights(body?: string): string[] {
  if (!body) return [];
  const lines = body
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => /^[-*•]\s+/.test(l))
    .map((l) => l.replace(/^[-*•]\s+/, '').replace(/`([^`]+)`/g, '$1'));
  return lines.slice(0, 4);
}

function mapGitHubRelease(raw: GitHubRelease): ReleaseEntry {
  const existing = FALLBACK_RELEASES.find((r) => r.tag === raw.tag_name);
  const assets = raw.assets ?? [];
  const installer = assets.find((a) => /^bb-setup-.*\.exe$/i.test(a.name));
  const hasDelta = assets.some((a) => a.name.endsWith('.delta'));
  const parsedHighlights = parseHighlights(raw.body);
  const highlights = parsedHighlights.length > 0 ? parsedHighlights : (existing?.highlights ?? []);

  const headline =
    existing?.headline ??
    (highlights[0] ? highlights[0].split(/[：:。；;]/)[0].slice(0, 40) : raw.name || raw.tag_name);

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
        return;
      }
    }
  } catch {
    // ignore storage errors
  }

  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases?per_page=20`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const rawList = (await res.json()) as GitHubRelease[];
    const mapped = rawList
      .filter((r) => !r.draft && !r.prerelease && r.tag_name)
      .map(mapGitHubRelease);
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

  return {
    releases,
    latest,
    latestVersion,
    latestInstallerUrl,
    latestInstallerName,
    latestInstallerSizeMB,
  };
}
