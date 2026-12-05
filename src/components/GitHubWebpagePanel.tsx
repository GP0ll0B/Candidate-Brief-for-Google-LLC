import React, { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  GitBranch,
  GitCommit,
  Globe,
  RefreshCw,
  Star,
} from 'lucide-react';
import { GITHUB_PAGES_URL, GITHUB_TARGET } from '../data/dossierDefaults';

interface GitHubUser {
  login: string;
  name: string | null;
  avatar_url: string;
  html_url: string;
  bio: string | null;
  location: string | null;
  blog: string | null;
  public_repos: number;
  followers: number;
  following: number;
}

interface GitHubRepo {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  updated_at: string;
  has_pages: boolean;
}

interface GitHubCommit {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: {
      name: string;
      date: string;
    };
  };
}

interface GitHubWebpagePanelProps {
  onInspectCode: (label: string) => void;
}

const STORAGE_KEY_TARGET = 'gph_github_target_v1';
const STORAGE_KEY_PAGES = 'gph_github_pages_url_v1';

const OWNER_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,38})$/;
const REPO_RE = /^[a-zA-Z0-9._-]{1,100}$/;

function parseGitHubTarget(raw: string): { owner: string; repo: string | null } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Support full https://github.com/owner or https://github.com/owner/repo URLs
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      const u = new URL(trimmed);
      if (u.hostname === 'github.com' || u.hostname === 'www.github.com') {
        const parts = u.pathname.replace(/^\/+|\/+$/g, '').split('/');
        const owner = parts[0] || '';
        const repo = parts[1] ? parts[1].replace(/\.git$/i, '') : null;
        if (!OWNER_RE.test(owner)) return null;
        if (repo && !REPO_RE.test(repo)) return null;
        return { owner, repo };
      }
      if (u.hostname.endsWith('.github.io')) {
        const owner = u.hostname.slice(0, -'.github.io'.length);
        const parts = u.pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
        const repo = parts[0] || null;
        if (!OWNER_RE.test(owner)) return null;
        if (repo && !REPO_RE.test(repo)) return null;
        return { owner, repo };
      }
      return null;
    } catch {
      return null;
    }
  }

  const cleaned = trimmed.replace(/^@/, '').replace(/^\/+|\/+$/g, '');
  const parts = cleaned.split('/');
  if (parts.length === 1 && OWNER_RE.test(parts[0])) {
    return { owner: parts[0], repo: null };
  }
  if (parts.length === 2 && OWNER_RE.test(parts[0]) && REPO_RE.test(parts[1])) {
    return { owner: parts[0], repo: parts[1].replace(/\.git$/i, '') };
  }
  return null;
}

function validateSafeHttpsUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const candidate = trimmed.startsWith('https://') ? trimmed : `https://${trimmed.replace(/^http:\/\//i, '')}`;
  try {
    const u = new URL(candidate);
    if (u.protocol !== 'https:') return null;
    return u.toString();
  } catch {
    return null;
  }
}

function validateGitHubPagesUrl(raw: string): string | null {
  const safe = validateSafeHttpsUrl(raw);
  if (!safe) return null;
  try {
    const u = new URL(safe);
    if (u.hostname === 'github.io' || u.hostname.endsWith('.github.io')) {
      return u.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export const GitHubWebpagePanel: React.FC<GitHubWebpagePanelProps> = ({ onInspectCode }) => {
  const [targetInput, setTargetInput] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_TARGET) || GITHUB_TARGET;
    } catch {
      return GITHUB_TARGET;
    }
  });
  const [pagesUrlInput, setPagesUrlInput] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_PAGES) || GITHUB_PAGES_URL;
    } catch {
      return GITHUB_PAGES_URL;
    }
  });
  const [activePagesUrl, setActivePagesUrl] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PAGES) || GITHUB_PAGES_URL;
      return validateGitHubPagesUrl(saved);
    } catch {
      return GITHUB_PAGES_URL;
    }
  });

  const [profile, setProfile] = useState<GitHubUser | null>(null);
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [commits, setCommits] = useState<GitHubCommit[]>([]);
  const [selectedRepo, setSelectedRepo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showDeployGuide, setShowDeployGuide] = useState(false);

  const loadGitHubData = useCallback(
    async (rawTarget: string, shouldTrack = true) => {
      const parsed = parseGitHubTarget(rawTarget);
      if (!parsed) {
        setError('Enter a valid GitHub username, owner/repo, or github.com / github.io URL.');
        return;
      }

      setLoading(true);
      setError('');
      setCommits([]);

      try {
        const headers: HeadersInit = { Accept: 'application/vnd.github+json' };
        const [userRes, reposRes] = await Promise.all([
          fetch(`https://api.github.com/users/${encodeURIComponent(parsed.owner)}`, { headers }),
          fetch(
            `https://api.github.com/users/${encodeURIComponent(parsed.owner)}/repos?sort=updated&per_page=8`,
            { headers }
          ),
        ]);

        if (userRes.status === 404) {
          throw new Error(`GitHub account "${parsed.owner}" was not found.`);
        }
        if (userRes.status === 403 || reposRes.status === 403) {
          throw new Error('GitHub public API rate limit reached. Try again shortly.');
        }
        if (!userRes.ok) {
          throw new Error(`GitHub API error (HTTP ${userRes.status}).`);
        }

        const userData = (await userRes.json()) as GitHubUser;
        const repoList = reposRes.ok ? ((await reposRes.json()) as GitHubRepo[]) : [];

        setProfile(userData);
        setRepos(Array.isArray(repoList) ? repoList : []);

        const focusRepo = parsed.repo || repoList[0]?.name || null;
        setSelectedRepo(focusRepo);

        if (focusRepo) {
          const cRes = await fetch(
            `https://api.github.com/repos/${encodeURIComponent(parsed.owner)}/${encodeURIComponent(focusRepo)}/commits?per_page=5`,
            { headers }
          );
          if (cRes.ok) {
            const cData = (await cRes.json()) as GitHubCommit[];
            setCommits(Array.isArray(cData) ? cData : []);
          }
        }

        // Auto-detect github.io page if not already provided
        if (rawTarget.includes('.github.io')) {
          const validPage = validateGitHubPagesUrl(rawTarget);
          if (validPage) {
            setPagesUrlInput(validPage);
            setActivePagesUrl(validPage);
            try {
              localStorage.setItem(STORAGE_KEY_PAGES, validPage);
            } catch {
              // ignore storage errors
            }
          }
        } else if (focusRepo) {
          const hit = repoList.find((r) => r.name.toLowerCase() === focusRepo.toLowerCase());
          const inferred = hit?.homepage && validateGitHubPagesUrl(hit.homepage)
            ? validateGitHubPagesUrl(hit.homepage)
            : hit?.has_pages
            ? `https://${parsed.owner.toLowerCase()}.github.io/${hit.name}/`
            : null;
          if (inferred && !pagesUrlInput) {
            setPagesUrlInput(inferred);
            setActivePagesUrl(inferred);
          }
        }

        try {
          localStorage.setItem(STORAGE_KEY_TARGET, rawTarget.trim());
        } catch {
          // ignore storage errors
        }

        if (shouldTrack) {
          onInspectCode(`GitHub: ${parsed.owner}${parsed.repo ? `/${parsed.repo}` : ''}`);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to reach GitHub API.');
      } finally {
        setLoading(false);
      }
    },
    [onInspectCode, pagesUrlInput]
  );

  // Auto-load saved or default GitHub target on mount
  useEffect(() => {
    let initial = GITHUB_TARGET;
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TARGET);
      if (saved) initial = saved;
    } catch {
      // ignore storage errors
    }
    void loadGitHubData(initial, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLoadRepoCommits = async (owner: string, repoName: string) => {
    setSelectedRepo(repoName);
    try {
      const res = await fetch(
        `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/commits?per_page=5`,
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      if (res.ok) {
        const data = (await res.json()) as GitHubCommit[];
        setCommits(Array.isArray(data) ? data : []);
      } else {
        setCommits([]);
      }
      onInspectCode(`GitHub commits: ${owner}/${repoName}`);
    } catch {
      setCommits([]);
    }
  };

  const handleSubmitTarget = (e: React.FormEvent) => {
    e.preventDefault();
    void loadGitHubData(targetInput, true);
  };

  const handlePreviewPages = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = validateGitHubPagesUrl(pagesUrlInput);
    if (!valid) {
      setError('GitHub Pages embed only accepts verified https://*.github.io URLs.');
      return;
    }
    setError('');
    setActivePagesUrl(valid);
    setShowPreview(true);
    try {
      localStorage.setItem(STORAGE_KEY_PAGES, valid);
    } catch {
      // ignore storage errors
    }
    onInspectCode(`GitHub Pages: ${valid}`);
  };

  const safeBlogUrl = validateSafeHttpsUrl(profile?.blog);

  return (
    <section className="hc-surface bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
      <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-slate-950 dark:text-white">
            05. Live GitHub Repository &amp; Webpage Integration
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 hc-muted">
            Connect any public GitHub profile, repository, or GitHub Pages site (
            <code className="font-mono">*.github.io</code>) via the live GitHub REST API.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowDeployGuide((prev) => !prev)}
          aria-expanded={showDeployGuide}
          className="no-print inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 cursor-pointer whitespace-nowrap self-start lg:self-auto"
        >
          <Globe className="w-3.5 h-3.5 text-[#1a56db] dark:text-[#60a5fa]" aria-hidden="true" />
          GitHub Pages Auto-Deploy Setup
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${showDeployGuide ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>
      </div>

      {showDeployGuide && (
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 space-y-2">
          <p className="font-bold text-slate-950 dark:text-white">
            This repository includes an automated GitHub Pages workflow (
            <code className="font-mono">.github/workflows/deploy-pages.yml</code>).
          </p>
          <ol className="list-decimal list-inside space-y-1 leading-relaxed">
            <li>
              Push your synced changes from Google AI Studio to the{' '}
              <code className="font-mono">main</code> branch on GitHub.
            </li>
            <li>
              In your GitHub repository, open <strong>Settings → Pages</strong> and set{' '}
              <strong>Source</strong> to <strong>GitHub Actions</strong>.
            </li>
            <li>
              The workflow automatically configures the correct asset base path (
              <code className="font-mono">/</code> or <code className="font-mono">/&lt;repo&gt;/</code>
              ) and publishes your live webpage at{' '}
              <code className="font-mono">https://&lt;username&gt;.github.io/&lt;repo&gt;/</code>.
            </li>
          </ol>
        </div>
      )}

      {/* Connection Controls */}
      <div className="p-6 space-y-4 border-b border-slate-200 dark:border-slate-800 no-print">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <form onSubmit={handleSubmitTarget} className="space-y-1.5">
            <label
              htmlFor="gh-target-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              GitHub Username, <code className="font-mono">owner/repo</code>, or URL
            </label>
            <div className="flex gap-2">
              <input
                id="gh-target-input"
                type="text"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="e.g. username or owner/gph-neurocore"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 min-h-[38px]"
              />
              <button
                type="submit"
                disabled={loading || !targetInput.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#1a56db] hover:bg-[#1646b3] disabled:opacity-60 whitespace-nowrap cursor-pointer min-h-[38px]"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                {loading ? 'Loading...' : 'Connect'}
              </button>
            </div>
          </form>

          <form onSubmit={handlePreviewPages} className="space-y-1.5">
            <label
              htmlFor="gh-pages-input"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              GitHub Pages Live Webpage (<code className="font-mono">https://*.github.io/...</code>)
            </label>
            <div className="flex gap-2">
              <input
                id="gh-pages-input"
                type="url"
                value={pagesUrlInput}
                onChange={(e) => setPagesUrlInput(e.target.value)}
                placeholder="https://username.github.io/repository/"
                className="flex-1 min-w-0 px-3 py-2 text-xs font-mono bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 min-h-[38px]"
              />
              <button
                type="submit"
                disabled={!pagesUrlInput.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-900 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 disabled:opacity-60 whitespace-nowrap cursor-pointer min-h-[38px]"
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                {showPreview ? 'Reload' : 'Embed Page'}
              </button>
            </div>
          </form>
        </div>

        {error && (
          <p role="alert" className="text-xs font-semibold text-red-700 dark:text-red-400">
            {error}
          </p>
        )}
      </div>

      {/* Live GitHub Profile & Repositories */}
      {!profile && !activePagesUrl ? (
        <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
          Enter your public GitHub handle or repository above to stream live repositories, commit history, and GitHub Pages webpage links directly for Google reviewers.
        </div>
      ) : (
        <div className="p-6 space-y-6">
          {profile && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={profile.avatar_url}
                    alt={`${profile.name || profile.login} GitHub avatar`}
                    className="w-12 h-12 object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <h3 className="text-base font-bold text-slate-950 dark:text-white truncate">
                        {profile.name || profile.login}
                      </h3>
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        @{profile.login}
                      </span>
                    </div>
                    {profile.bio && (
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                        {profile.bio}
                      </p>
                    )}
                    <p className="mt-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {profile.public_repos} public repos · {profile.followers} followers
                      {profile.location ? ` · ${profile.location}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 shrink-0 text-xs font-semibold">
                  {safeBlogUrl && (
                    <a
                      href={safeBlogUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-slate-700 dark:text-slate-300 hover:underline"
                    >
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      Website
                    </a>
                  )}
                  <a
                    href={profile.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#1a56db] dark:text-[#60a5fa] hover:underline"
                  >
                    Open on GitHub
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {repos.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {repos.map((repo) => {
                    const isSelected = selectedRepo === repo.name;
                    const repoPagesUrl =
                      validateGitHubPagesUrl(repo.homepage || '') ||
                      (repo.has_pages
                        ? `https://${profile.login.toLowerCase()}.github.io/${repo.name}/`
                        : null);
                    return (
                      <div
                        key={repo.id}
                        className={`p-4 border flex flex-col justify-between transition-colors ${
                          isSelected
                            ? 'border-[#1a56db] bg-blue-50/40 dark:bg-blue-950/20'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => handleLoadRepoCommits(profile.login, repo.name)}
                              className="inline-flex items-center gap-1.5 text-sm font-mono font-bold text-slate-950 dark:text-white hover:text-[#1a56db] dark:hover:text-[#60a5fa] text-left cursor-pointer break-all"
                            >
                              <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#1a56db] dark:text-[#60a5fa]" aria-hidden="true" />
                              {repo.name}
                            </button>
                            <a
                              href={repo.html_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${repo.name} on GitHub`}
                              className="text-slate-500 hover:text-slate-950 dark:hover:text-white shrink-0"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          </div>
                          {repo.description && (
                            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
                              {repo.description}
                            </p>
                          )}
                        </div>

                        <div className="mt-3 pt-2.5 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                          <div className="flex items-center gap-3">
                            {repo.language && <span>{repo.language}</span>}
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3 h-3" aria-hidden="true" />
                              {repo.stargazers_count}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <GitBranch className="w-3 h-3" aria-hidden="true" />
                              {repo.forks_count}
                            </span>
                          </div>
                          {repoPagesUrl && (
                            <button
                              type="button"
                              onClick={() => {
                                setPagesUrlInput(repoPagesUrl);
                                setActivePagesUrl(repoPagesUrl);
                                setShowPreview(true);
                              }}
                              className="font-sans font-semibold text-emerald-700 dark:text-emerald-400 hover:underline cursor-pointer"
                            >
                              Live Page →
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {selectedRepo && commits.length > 0 && (
                <div className="pt-2">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2.5 flex items-center gap-1.5">
                    <GitCommit className="w-3.5 h-3.5 text-[#1a56db] dark:text-[#60a5fa]" aria-hidden="true" />
                    Recent Commits — {profile.login}/{selectedRepo}
                  </h4>
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800">
                    {commits.map((c) => (
                      <div
                        key={c.sha}
                        className="px-4 py-2.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-1.5"
                      >
                        <a
                          href={c.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-slate-800 dark:text-slate-200 hover:text-[#1a56db] dark:hover:text-[#60a5fa] hover:underline truncate"
                        >
                          {c.commit.message.split('\n')[0]}
                        </a>
                        <span className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                          {c.sha.slice(0, 7)} · {c.commit.author.name} ·{' '}
                          {new Date(c.commit.author.date).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}

          {/* Live GitHub Pages Webpage Preview */}
          {activePagesUrl && showPreview && (
            <div className="space-y-2 pt-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                  Embedded GitHub Pages Preview:{' '}
                  <span className="font-mono text-slate-600 dark:text-slate-400 break-all">
                    {activePagesUrl}
                  </span>
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <a
                    href={activePagesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-[#1a56db] dark:text-[#60a5fa] hover:underline"
                  >
                    Open in new tab
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setShowPreview(false)}
                    className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Hide
                  </button>
                </div>
              </div>
              {(() => {
                let isSelfUrl = false;
                if (typeof window !== 'undefined') {
                  try {
                    const targetU = new URL(activePagesUrl);
                    const curU = new URL(window.location.href);
                    isSelfUrl =
                      targetU.origin.toLowerCase() === curU.origin.toLowerCase() &&
                      targetU.pathname.replace(/\/+$/, '').toLowerCase() ===
                        curU.pathname.replace(/\/+$/, '').toLowerCase();
                  } catch {
                    isSelfUrl = false;
                  }
                }
                if (isSelfUrl) {
                  return (
                    <div className="border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-xs text-slate-600 dark:text-slate-300">
                      You are already viewing this live GitHub Pages deployment directly. Enter another{' '}
                      <code className="font-mono">*.github.io</code> URL above to preview a different project page.
                    </div>
                  );
                }
                return (
                  <div className="border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 h-[480px] w-full">
                    <iframe
                      title="GitHub Pages Live Webpage Preview"
                      src={activePagesUrl}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      referrerPolicy="no-referrer"
                      className="w-full h-full border-0"
                    />
                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
