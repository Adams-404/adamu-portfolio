#!/usr/bin/env node
/**
 * Builds web/src/data/githubRepos.ts from the GitHub API snapshot for Adams-404.
 * Usage:
 *   node scripts/sync-github.mjs [/path/to/repos.json]
 * If no JSON path is passed, fetches live from GitHub public API.
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const OUT_FILE = path.resolve(__dirname, '../src/data/githubRepos.ts')
const USERNAME = 'Adams-404'

// Clean, curated descriptions for key repos that lack a GitHub bio line.
// Copy follows CLAUDE.md: English only, no em dashes, no "full-stack", no "founder".
const DESCRIPTION_OVERRIDES = {
  'Adams-404': 'GitHub profile README and overview of current work.',
  'Adams-404.github.io': 'Personal web page hosted on GitHub Pages.',
  'ARIA': 'Agentic WhatsApp assistant for everyday workflows and task automation.',
  'Campus-Deal-NG': 'Campus commerce marketplace for students to buy, sell, and trade.',
  'Sketch-Flow-AI': 'AI-assisted visual sketching and interactive flow studio.',
  'Ping_her': 'Lightweight TypeScript messaging and quick-ping web app.',
  'Genomic-OS': 'Browser-based genomics workspace for exploring biological sequences and data.',
  'mutamap-dna-visualizer': 'Interactive DNA sequence and mutation visualizer built in TypeScript.',
  'MutaMap': 'R toolkit for mapping and visualizing genetic mutations.',
  'bash-ncbi-downloader': 'Shell utility for querying and downloading sequence datasets from NCBI.',
  'c-cell-simulation': 'Low-level cellular biology simulation written in C.',
  'MycoTrack': 'Mycology and biological tracking web application.',
  'Kula-Health': 'Digital health companion and patient care web application.',
  'nutrilife-companion': 'Nutrition and wellness companion built with TypeScript.',
  'agri-sense-ai': 'Agricultural sensing and AI advisory web interface.',
  'fastfind-data': 'Geospatial and property data pipeline powering FastFind360.',
  'FastFind-Sandbox': 'Experimental Python sandbox for FastFind360 property intelligence.',
  'hand-tracker': 'Real-time computer vision hand tracking prototype in Python.',
  'venice-boat-classification-cnn': 'Convolutional neural network notebook for boat image classification.',
  'R3ND3R-9': 'Interactive Streamlit data and machine learning demo app.',
  'OCI-vm-automation': 'Automation scripts for provisioning and managing Oracle Cloud virtual machines.',
  'RepoRelay': 'GitHub repository relay and developer workflow utility.',
  'beamcast': 'Real-time web broadcasting and casting prototype.',
  'aws-demo': 'Cloud architecture and AWS deployment demo page.',
  'avora': 'Cross-platform Flutter mobile application.',
  'commit-message-coach': 'Python CLI helper for writing clear, conventional git commit messages.',
  'doc-summarizer': 'Python tool for summarizing long documents into concise notes.',
  'documentation-generator-skill': 'Agent skill for generating structured technical documentation.',
  'multi-agent-orchestrator-skill': 'Agent skill for coordinating multi-agent engineering workflows.',
  'skills': 'Reusable collection of AI coding agent skills and automation tools.',
  'the-griots-cipher-v1': 'Interactive storytelling and cipher puzzle experience.',
  '3d-melee-roguelike': '3D browser melee roguelike game deployed on Vercel.',
  'koi-fish': 'Interactive generative koi pond canvas animation.',
  'exodus-chronicles': 'Narrative-driven interactive web game experience.',
  'runic-brawl': 'Fast-paced runic arena browser game in TypeScript.',
  'divinebound-rpg': 'Browser-based role-playing adventure game.',
  'netborn-game-development': 'Web game development showcase and interactive playable demos.',
  'DiscoverKaya': 'Web presence and discovery platform for Kaya & Co.',
  'Krisp-Co.': 'Modern brand and storefront web experience for Krisp Co.',
  'services_propabridge-api': 'Backend API service for Propabridge property listings and AI search.',
  'propabridge-vector-search-sandbox': 'Vector similarity search sandbox for real estate queries.',
  'courseadvisor-ai': 'AI academic course advisor web app for university students.',
  'smart-campus-connect': 'Campus connectivity and student services web platform.',
  'school-nav': 'Interactive campus navigation assistant for students.',
  'Uni-Gigs': 'University student gig and job exchange platform.',
  'gdg-gsu-tech-academy': 'Learning portal for Google Developer Group GSU Tech Academy.',
  'fasteat': 'Fast local food ordering and delivery web app.',
  'nexa-retail-hub': 'Retail storefront and inventory hub web application.',
  'echo-verse': 'Modern e-commerce storefront prototype.',
  'boty-e-commerce': 'E-commerce web application built with TypeScript.',
  'monk-s-crave-clone': 'Food brand web interface clone and UI study.',
  'cybernetic-collection': 'Futuristic digital showcase and UI collection.',
  'ns5-website': 'Responsive web application and landing experience.',
  'Esux': 'Web interface and interactive product prototype.',
  'delta-77': 'Experimental web app deployed on Vercel.',
  'agentik': 'Autonomous AI agent experimentation workspace.',
  'Oralo': 'Python voice and language processing prototype.',
  'signalos': 'Flutter mobile interface and signal utility.',
  'code-architect': 'AI-assisted software architecture planning interface.',
  'scholaria': 'Academic study and research organization platform.',
  'Between': 'Minimalist web app experiment built in TypeScript.',
  'daily-insight': 'Daily curated insights and briefing web app.',
  'lendsqr-fe-test': 'Frontend engineering dashboard implementation for Lendsqr.',
  'H4J4R4.2': 'Interactive creative web page hosted on GitHub Pages.',
  'Profile-generator': 'Developer profile card and README generator.',
  'Anthra---EarthFolk': 'Interactive worldbuilding and EarthFolk web experience.',
  'orbit-mind-pod': 'Focused personal knowledge and mind-mapping web app.',
  'Linka': 'Link management and quick-sharing web utility.',
  'taro': 'Clean interactive web application deployed on Vercel.',
  'NexusUI': 'Modern UI starter kit and component showcase.',
  'voice-agent-server': 'Real-time TypeScript server for conversational voice agents.',
  'VibroLearn': 'Interactive Flutter learning application.',
  'Do-it': 'Lightweight Flutter task and habit tracker.',
  'B-Plan': 'Flutter business planning and goal tracking app.',
  'Project-Etherion': 'Creative interactive web experience hosted on GitHub Pages.',
  'Hack_Day_Demo': 'Live hackathon prototype built for Hack Day Gombe.',
  'Climaura': 'Weather and climate visualization web app.',
  'identity-sentinel': 'Identity verification and security monitoring prototype.',
  'backend-week-1': 'Node.js backend fundamentals and API exercises.',
  'AI-Academy': 'Interactive learning portal for AI fundamentals.',
  'Portfolio': 'Earlier personal portfolio website.',
  'portfolio.advance': 'Previous interactive personal portfolio deployed on Vercel.',
  'My-old-portfolio': 'Archived TypeScript developer portfolio.',
  'Haleems-': 'Web project repository.',
  'devfest-arena': 'Live multiplayer trivia and event arena built for DevFest.',
  'Chatober': 'Real-time community chat web app deployed on Vercel.',
}

function sanitizeCopy(text) {
  if (!text) return ''
  return text
    .replace(/\u2014|\u2013/g, '...')
    .replace(/full-stack/gi, 'end-to-end')
    .replace(/founder/gi, 'creator')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeUrl(url) {
  if (!url) return null
  const trimmed = url.trim()
  if (!trimmed) return null
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`
  return null
}

function inferCategory(repo) {
  const hay = `${repo.name} ${repo.description || ''} ${(repo.topics || []).join(' ')} ${repo.language || ''}`.toLowerCase()
  if (/(dna|genom|bio|cell|ncbi|blast|myelin|mutamap|myco|health|nutri|kasa|earth|synaptiq|agri|bccd|blood|mindbridge|optikey|cnn|ai|gemma|llm|agent|vector|ml|neural)/.test(hay)) {
    return 'Biology & AI'
  }
  if (/(linux|hypr|shell|cli|termux|usb|oci|vm|bash|ghostlink|linksy|doterm|sprocket|clearport|commit|memory|relay|backend|api|server)/.test(hay)) {
    return 'Systems & CLI'
  }
  if (/(game|rpg|brawl|roguelike|snake|koi|redacted|chronicles|arena|cipher|realms|vr|3d)/.test(hay)) {
    return 'Games & 3D'
  }
  if (repo.language === 'Dart' || repo.language === 'Kotlin') {
    return 'Mobile Apps'
  }
  return 'Web & Platforms'
}

function inferDescription(repo) {
  if (DESCRIPTION_OVERRIDES[repo.name]) return DESCRIPTION_OVERRIDES[repo.name]
  if (repo.description && repo.description.trim()) return sanitizeCopy(repo.description)
  const pretty = repo.name.replace(/[-_]+/g, ' ').trim()
  const lang = repo.language ? ` built with ${repo.language}` : ''
  const live = normalizeUrl(repo.homepage) ? ' with a live web deployment' : ''
  return `${pretty}: open-source project${lang}${live}.`
}

async function loadRepos() {
  const jsonPath = process.argv[2]
  if (jsonPath && fs.existsSync(jsonPath)) {
    return JSON.parse(fs.readFileSync(jsonPath, 'utf8'))
  }
  const all = []
  for (let page = 1; page <= 5; page++) {
    const res = await fetch(
      `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated&page=${page}`,
      { headers: { Accept: 'application/vnd.github+json' } }
    )
    if (!res.ok) throw new Error(`GitHub API ${res.status}`)
    const batch = await res.json()
    if (!Array.isArray(batch) || batch.length === 0) break
    all.push(...batch)
    if (batch.length < 100) break
  }
  return all
}

const raw = await loadRepos()

// Sort: original repos with live demos / stars / recent pushes first, keeping all repos
const items = raw
  .filter((r) => !r.private)
  .map((r) => {
    const homepage = normalizeUrl(r.homepage)
    return {
      name: r.name,
      description: inferDescription(r),
      language: r.language || null,
      stars: r.stargazers_count || 0,
      forks: r.forks_count || 0,
      url: r.html_url,
      homepage,
      previewImage: `https://opengraph.githubassets.com/1/${USERNAME}/${encodeURIComponent(r.name)}`,
      isFork: Boolean(r.fork),
      archived: Boolean(r.archived),
      topics: Array.isArray(r.topics) ? r.topics : [],
      category: inferCategory(r),
      pushedAt: r.pushed_at || r.updated_at || r.created_at,
    }
  })
  .sort((a, b) => {
    // Original repos ahead of forks, then stars, then live demos, then recency
    if (a.isFork !== b.isFork) return a.isFork ? 1 : -1
    if (b.stars !== a.stars) return b.stars - a.stars
    if (Boolean(b.homepage) !== Boolean(a.homepage)) return b.homepage ? 1 : -1
    return new Date(b.pushedAt).getTime() - new Date(a.pushedAt).getTime()
  })

const content = `// Auto-generated snapshot of public GitHub repositories for ${USERNAME}.
// Re-sync anytime with: node scripts/sync-github.mjs
// The UI also fetches live updates from the GitHub API on load and merges them cleanly.

export type RepoCategory =
  | 'Biology & AI'
  | 'Web & Platforms'
  | 'Systems & CLI'
  | 'Mobile Apps'
  | 'Games & 3D'

export interface GithubRepo {
  name: string
  description: string
  language: string | null
  stars: number
  forks: number
  url: string
  homepage: string | null
  previewImage: string
  isFork: boolean
  archived: boolean
  topics: string[]
  category: RepoCategory
  pushedAt: string
}

export const GITHUB_USERNAME = '${USERNAME}'

export const GITHUB_REPOS_SNAPSHOT: GithubRepo[] = ${JSON.stringify(items, null, 2)}
`

fs.writeFileSync(OUT_FILE, content, 'utf8')
console.log(`Wrote ${items.length} repositories (${items.filter((i) => !i.isFork).length} original, ${items.filter((i) => i.homepage).length} with live previews) to ${OUT_FILE}`)
