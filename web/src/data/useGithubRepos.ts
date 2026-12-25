import { useEffect, useState } from 'react'
import {
  GITHUB_REPOS_SNAPSHOT,
  GITHUB_USERNAME,
  type GithubRepo,
  type RepoCategory,
} from './githubRepos'

const CACHE_KEY = `gh_repos_v1_${GITHUB_USERNAME}`
const CACHE_TTL_MS = 15 * 60 * 1000

interface RawGithubRepo {
  name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  html_url: string
  homepage: string | null
  fork: boolean
  archived: boolean
  private: boolean
  topics?: string[]
  pushed_at?: string
  updated_at?: string
  created_at?: string
}

function normalizeUrl(url: string | null | undefined): string | null {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`
  return null
}

function sanitizeCopy(text: string): string {
  return text
    .replace(/\u2014|\u2013/g, '...')
    .replace(/full-stack/gi, 'end-to-end')
    .replace(/founder/gi, 'creator')
    .replace(/\s+/g, ' ')
    .trim()
}

function inferCategory(r: RawGithubRepo): RepoCategory {
  const hay = `${r.name} ${r.description || ''} ${(r.topics || []).join(' ')} ${r.language || ''}`.toLowerCase()
  if (/(dna|genom|bio|cell|ncbi|blast|myelin|mutamap|myco|health|nutri|kasa|earth|synaptiq|agri|bccd|blood|mindbridge|optikey|cnn|ai|gemma|llm|agent|vector|ml|neural)/.test(hay)) {
    return 'Biology & AI'
  }
  if (/(linux|hypr|shell|cli|termux|usb|oci|vm|bash|ghostlink|linksy|doterm|sprocket|clearport|commit|memory|relay|backend|api|server)/.test(hay)) {
    return 'Systems & CLI'
  }
  if (/(game|rpg|brawl|roguelike|snake|koi|redacted|chronicles|arena|cipher|realms|vr|3d)/.test(hay)) {
    return 'Games & 3D'
  }
  if (r.language === 'Dart' || r.language === 'Kotlin') {
    return 'Mobile Apps'
  }
  return 'Web & Platforms'
}

function mergeLiveRepos(live: RawGithubRepo[]): GithubRepo[] {
  const byName = new Map(GITHUB_REPOS_SNAPSHOT.map((r) => [r.name.toLowerCase(), r]))

  return live
    .filter((r) => !r.private)
    .map((r): GithubRepo => {
      const existing = byName.get(r.name.toLowerCase())
      const homepage = normalizeUrl(r.homepage) || existing?.homepage || null
      const liveDesc = r.description?.trim() ? sanitizeCopy(r.description) : ''
      const fallback = `${r.name.replace(/[-_]+/g, ' ').trim()}: open-source project${r.language ? ` built with ${r.language}` : ''}.`

      return {
        name: r.name,
        description: liveDesc || existing?.description || fallback,
        language: r.language || existing?.language || null,
        stars: r.stargazers_count ?? existing?.stars ?? 0,
        forks: r.forks_count ?? existing?.forks ?? 0,
        url: r.html_url,
        homepage,
        previewImage: `https://opengraph.githubassets.com/1/${GITHUB_USERNAME}/${encodeURIComponent(r.name)}`,
        isFork: Boolean(r.fork),
        archived: Boolean(r.archived),
        topics: Array.isArray(r.topics) && r.topics.length ? r.topics : existing?.topics || [],
        category: existing?.category || inferCategory(r),
        pushedAt: r.pushed_at || r.updated_at || r.created_at || existing?.pushedAt || '',
      }
    })
    .sort((a, b) => {
      if (a.isFork !== b.isFork) return a.isFork ? 1 : -1
      if (b.stars !== a.stars) return b.stars - a.stars
      if (Boolean(b.homepage) !== Boolean(a.homepage)) return b.homepage ? 1 : -1
      return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime()
    })
}

export function useGithubRepos() {
  const [repos, setRepos] = useState<GithubRepo[]>(GITHUB_REPOS_SNAPSHOT)
  const [liveSynced, setLiveSynced] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function sync() {
      try {
        const cached = sessionStorage.getItem(CACHE_KEY)
        if (cached) {
          const parsed = JSON.parse(cached) as { ts: number; data: GithubRepo[] }
          if (Date.now() - parsed.ts < CACHE_TTL_MS && Array.isArray(parsed.data) && parsed.data.length > 0) {
            if (!cancelled) {
              setRepos(parsed.data)
              setLiveSynced(true)
            }
            return
          }
        }
      } catch {
        // Ignore storage errors (private mode, quota, etc.)
      }

      try {
        const all: RawGithubRepo[] = []
        for (let page = 1; page <= 3; page++) {
          const res = await fetch(
            `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated&page=${page}`,
            { headers: { Accept: 'application/vnd.github+json' } }
          )
          if (!res.ok) break
          const batch = (await res.json()) as RawGithubRepo[]
          if (!Array.isArray(batch) || batch.length === 0) break
          all.push(...batch)
          if (batch.length < 100) break
        }
        if (all.length > 0 && !cancelled) {
          const merged = mergeLiveRepos(all)
          setRepos(merged)
          setLiveSynced(true)
          try {
            sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: merged }))
          } catch {
            // Ignore cache write errors
          }
        }
      } catch {
        // Offline or rate-limited: snapshot stays active
      }
    }

    sync()
    return () => {
      cancelled = true
    }
  }, [])

  return { repos, liveSynced }
}
