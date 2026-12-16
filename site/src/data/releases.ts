import releasesJson from './releases.json';

export type ReleaseSeries = 'all' | 'v0.3' | 'v0.2' | 'v0.1';

export interface ReleaseEntry {
  tag: string;
  date: string;
  series: Exclude<ReleaseSeries, 'all'>;
  headline: string;
  installerName: string;
  installerUrl: string;
  installerSizeMB: string;
  hasDelta: boolean;
  highlights: string[];
}

export const REPO_SLUG = 'QiYuOr2/FBB-release';
export const GITHUB_RELEASES_URL = `https://github.com/${REPO_SLUG}/releases`;

export const FALLBACK_RELEASES: ReleaseEntry[] = releasesJson as ReleaseEntry[];
export const LATEST_VERSION = FALLBACK_RELEASES[0]?.tag ?? 'v1.0.0';
export const LATEST_RELEASE_URL = `https://github.com/${REPO_SLUG}/releases/tag/${LATEST_VERSION}`;
export const INSTALL_PS1_URL = `https://github.com/${REPO_SLUG}/releases/download/${LATEST_VERSION}/install.ps1`;
export const INSTALL_PS1_CMD = `irm ${INSTALL_PS1_URL} | iex`;
export const LATEST_INSTALLER_URL = FALLBACK_RELEASES[0]?.installerUrl ?? LATEST_RELEASE_URL;
export const RELEASES = FALLBACK_RELEASES;
