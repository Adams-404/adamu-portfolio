import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GITHUB_USERNAME, type GithubRepo, type RepoCategory } from '../data/githubRepos'
import { useGithubRepos } from '../data/useGithubRepos'

const EASE = [0.22, 1, 0.36, 1]

type FilterKey = 'All' | 'Live Previews' | RepoCategory

const FILTERS: FilterKey[] = [
  'All',
  'Live Previews',
  'Biology & AI',
  'Web & Platforms',
  'Systems & CLI',
  'Mobile Apps',
  'Games & 3D',
]

const LANG_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572a5',
  Dart: '#00b4ab',
  Kotlin: '#a97bff',
  Go: '#00add8',
  Shell: '#89e051',
  HTML: '#e34c26',
  CSS: '#663399',
  C: '#555555',
  R: '#198ce7',
  'Jupyter Notebook': '#da5b0b',
}

function langColor(lang: string | null): string {
  return (lang && LANG_COLORS[lang]) || '#ffd9b3'
}

function formatDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function formatHost(url: string): string {
  try {
    return new URL(url).host.replace(/^www\./, '')
  } catch {
    return url
  }
}

function RepoCard({
  repo,
  onSelect,
}: {
  repo: GithubRepo
  onSelect: (repo: GithubRepo) => void
}) {
  const [imgFailed, setImgFailed] = useState(false)
  const accent = langColor(repo.language)

  return (
    <article className="gh-card" onClick={() => onSelect(repo)} role="button" tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelect(repo)
        }
      }}
    >
      <div
        className="gh-card-preview"
        style={{ '--lang-accent': accent } as React.CSSProperties}
      >
        {!imgFailed ? (
          <img
            src={repo.previewImage}
            alt={`${repo.name} repository preview`}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
          />
        ) : (
          <div className="gh-card-preview-fallback" aria-hidden="true">
            <span className="gh-fallback-cat">{repo.category}</span>
            <span className="gh-fallback-name">{repo.name}</span>
          </div>
        )}

        <div className="gh-card-badges">
          {repo.homepage && <span className="gh-pill is-live">Live Preview</span>}
          {repo.stars > 0 && <span className="gh-pill is-star">★ {repo.stars}</span>}
          {repo.isFork && <span className="gh-pill is-fork">Fork</span>}
        </div>
      </div>

      <div className="gh-card-body">
        <div className="gh-card-top">
          <h3 className="gh-card-name">{repo.name}</h3>
          <span className="gh-card-cat">{repo.category}</span>
        </div>

        <p className="gh-card-desc">{repo.description}</p>

        <div className="gh-card-foot">
          <div className="gh-card-meta">
            {repo.language && (
              <span className="gh-lang">
                <span className="gh-lang-dot" style={{ background: accent }} />
                {repo.language}
              </span>
            )}
            {repo.pushedAt && <span className="gh-date">{formatDate(repo.pushedAt)}</span>}
          </div>

          <div className="gh-card-actions" onClick={(e) => e.stopPropagation()}>
            {repo.homepage && (
              <a
                className="gh-action-link"
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
                title={`Open ${repo.name} live site`}
              >
                Live ↗
              </a>
            )}
            <a
              className="gh-action-link"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`View ${repo.name} on GitHub`}
            >
              Code ↗
            </a>
          </div>
        </div>
      </div>
    </article>
  )
}

function RepoModal({
  repo,
  onClose,
}: {
  repo: GithubRepo
  onClose: () => void
}) {
  const [mode, setMode] = useState<'live' | 'card'>(repo.homepage ? 'live' : 'card')
  const [imgFailed, setImgFailed] = useState(false)
  const accent = langColor(repo.language)

  return (
    <>
      <motion.div
        className="wk-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.28 }}
        onClick={onClose}
      />
      <motion.div
        className="wk-detail gh-modal"
        initial={{ opacity: 0, scale: 0.985, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.99, y: 8 }}
        transition={{ duration: 0.38, ease: EASE }}
      >
        <button className="wk-detail-close" onClick={onClose} aria-label="Close project preview">
          ✕
        </button>

        <div className="gh-modal-stage">
          {repo.homepage && (
            <div className="gh-modal-tabs">
              <button
                type="button"
                className={`gh-modal-tab${mode === 'live' ? ' is-active' : ''}`}
                onClick={() => setMode('live')}
              >
                Live Preview
              </button>
              <button
                type="button"
                className={`gh-modal-tab${mode === 'card' ? ' is-active' : ''}`}
                onClick={() => setMode('card')}
              >
                Repository Card
              </button>
              <span className="gh-modal-url">{formatHost(repo.homepage)}</span>
            </div>
          )}

          {mode === 'live' && repo.homepage ? (
            <div className="gh-iframe-wrap">
              <iframe
                src={repo.homepage}
                title={`${repo.name} live preview`}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                loading="lazy"
              />
            </div>
          ) : !imgFailed ? (
            <div className="gh-modal-banner">
              <img
                src={repo.previewImage}
                alt={`${repo.name} GitHub social preview`}
                onError={() => setImgFailed(true)}
              />
            </div>
          ) : (
            <div
              className="gh-modal-banner is-fallback"
              style={{ '--lang-accent': accent } as React.CSSProperties}
            >
              <span>{repo.name}</span>
            </div>
          )}
        </div>

        <article className="wk-detail-article gh-modal-article">
          <header className="wk-detail-head">
            <h3 className="wk-detail-title">{repo.name}</h3>
            <div className="wk-detail-sub">
              {[
                repo.category,
                repo.language,
                repo.stars > 0 ? `★ ${repo.stars} stars` : null,
                repo.forks > 0 ? `${repo.forks} forks` : null,
                repo.pushedAt ? `Updated ${formatDate(repo.pushedAt)}` : null,
              ]
                .filter(Boolean)
                .join('  ·  ')}
            </div>

            {repo.topics.length > 0 && (
              <div className="wk-detail-tags">
                {repo.topics.map((t) => (
                  <span key={t} className="wk-badge">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </header>

          <p className="gh-modal-desc">{repo.description}</p>

          <div className="gh-modal-links">
            {repo.homepage && (
              <a
                className="wk-detail-link"
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open live site <span aria-hidden="true">↗</span>
              </a>
            )}
            <a
              className="wk-detail-link is-secondary"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              View on GitHub <span aria-hidden="true">↗</span>
            </a>
          </div>
        </article>
      </motion.div>
    </>
  )
}

export default function GithubProjects() {
  const { repos, liveSynced } = useGithubRepos()
  const [filter, setFilter] = useState<FilterKey>('All')
  const [query, setQuery] = useState('')
  const [includeForks, setIncludeForks] = useState(false)
  const [selected, setSelected] = useState<GithubRepo | null>(null)

  const originalCount = useMemo(() => repos.filter((r) => !r.isFork).length, [repos])
  const forkCount = useMemo(() => repos.filter((r) => r.isFork).length, [repos])
  const liveCount = useMemo(
    () => repos.filter((r) => (includeForks || !r.isFork) && Boolean(r.homepage)).length,
    [repos, includeForks]
  )
  const totalStars = useMemo(() => repos.reduce((sum, r) => sum + r.stars, 0), [repos])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return repos.filter((r) => {
      if (!includeForks && r.isFork) return false
      if (filter === 'Live Previews' && !r.homepage) return false
      if (filter !== 'All' && filter !== 'Live Previews' && r.category !== filter) return false
      if (q) {
        const hay = `${r.name} ${r.description} ${r.language || ''} ${r.category} ${r.topics.join(' ')}`.toLowerCase()
        return hay.includes(q)
      }
      return true
    })
  }, [repos, filter, query, includeForks])

  useEffect(() => {
    if (!selected) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [selected])

  return (
    <section className="gh-showcase" lang="en" aria-label="GitHub Projects Archive">
      <div className="gh-inner">
        <header className="gh-header">
          <div className="gh-header-left">
            <div className="gh-eyebrow">
              <span>GITHUB ARCHIVE · @{GITHUB_USERNAME.toUpperCase()}</span>
              <span className={`gh-sync-pill${liveSynced ? ' is-live' : ''}`}>
                <span className="gh-sync-dot" aria-hidden="true" />
                {liveSynced ? 'Live synced' : 'GitHub linked'}
              </span>
            </div>
            <h2 className="gh-title">All GitHub Projects</h2>
            <p className="gh-subtitle">
              Every public repository from @{GITHUB_USERNAME}: biology tools, AI systems,
              platforms, CLI utilities, and live web previews.
            </p>
          </div>

          <div className="gh-header-right">
            <div className="gh-stats">
              <div className="gh-stat">
                <span className="gh-stat-val">{includeForks ? repos.length : originalCount}</span>
                <span className="gh-stat-label">Repositories</span>
              </div>
              <div className="gh-stat">
                <span className="gh-stat-val">{liveCount}</span>
                <span className="gh-stat-label">Live Previews</span>
              </div>
              <div className="gh-stat">
                <span className="gh-stat-val">{totalStars}</span>
                <span className="gh-stat-label">Stars</span>
              </div>
            </div>

            <a
              className="gh-profile-link"
              href={`https://github.com/${GITHUB_USERNAME}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              github.com/{GITHUB_USERNAME} <span aria-hidden="true">↗</span>
            </a>
          </div>
        </header>

        <div className="gh-controls">
          <div className="gh-filters" role="tablist" aria-label="Filter projects by category">
            {FILTERS.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={`gh-filter-btn${filter === key ? ' is-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {key}
              </button>
            ))}
          </div>

          <div className="gh-tools">
            <input
              type="search"
              className="gh-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search repositories, languages, topics..."
              aria-label="Search GitHub repositories"
            />
            {forkCount > 0 && (
              <button
                type="button"
                className={`gh-fork-toggle${includeForks ? ' is-active' : ''}`}
                onClick={() => setIncludeForks((v) => !v)}
              >
                {includeForks ? `Showing forks (+${forkCount})` : `Include forks (+${forkCount})`}
              </button>
            )}
          </div>
        </div>

        <div className="gh-count-row">
          Showing <strong>{filtered.length}</strong> of{' '}
          {includeForks ? repos.length : originalCount} repositories
        </div>

        <div className="gh-grid">
          {filtered.map((repo) => (
            <RepoCard key={repo.name} repo={repo} onSelect={setSelected} />
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="gh-empty">
            No repositories match "{query}". Try clearing the search or switching category.
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && <RepoModal key={selected.name} repo={selected} onClose={() => setSelected(null)} />}
      </AnimatePresence>
    </section>
  )
}
