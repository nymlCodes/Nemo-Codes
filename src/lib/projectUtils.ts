import { Project } from '../types'

export interface ResolvedProjectLinks {
  liveUrl?: string
  clientRepoUrl?: string
  serverRepoUrl?: string
}

export type ProjectArchitecture = 'Full Stack' | 'Frontend Only' | 'Backend / API' | string

/**
 * Validates and normalizes an optional external URL string.
 * Rejects empty values, placeholders ("N/A", "none", "#"), and non-HTTP(S) schemes.
 */
export function normalizeOptionalUrl(value?: string | null): string | undefined {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return trimmed
    }
    return undefined
  } catch {
    return undefined
  }
}

/**
 * Resolves live demo, client repository, and server repository URLs
 * using the existing backend contract (`liveUrl`, `githubUrl`, `server`)
 * while supporting backward-compatible aliases (`clientRepo`, `serverRepo`, etc.).
 */
export function getProjectLinks(project: Project): ResolvedProjectLinks {
  return {
    liveUrl: normalizeOptionalUrl(project.liveUrl ?? project.liveLink),
    clientRepoUrl: normalizeOptionalUrl(
      project.githubUrl ?? project.clientRepo ?? project.githubLink ?? project.github
    ),
    serverRepoUrl: normalizeOptionalUrl(project.server ?? project.serverRepo),
  }
}

/**
 * Derives project architecture from explicit metadata or actual repository presence.
 * Never infers architecture from the presence of a live demo URL.
 */
export function getProjectArchitecture(project: Project): ProjectArchitecture | null {
  if (typeof project.architecture === 'string' && project.architecture.trim().length > 0) {
    return project.architecture.trim()
  }

  const { clientRepoUrl, serverRepoUrl } = getProjectLinks(project)

  if (clientRepoUrl && serverRepoUrl) {
    return 'Full Stack'
  }
  if (serverRepoUrl && !clientRepoUrl) {
    return 'Backend / API'
  }
  if (clientRepoUrl && !serverRepoUrl) {
    return 'Frontend Only'
  }

  return null
}

/**
 * Resolves the canonical case study route for a project.
 */
export function getProjectRoute(project: Project): string {
  const slug =
    project._id ||
    project.id ||
    (project.title ? project.title.toLowerCase().trim().replace(/\s+/g, '-') : 'project')
  return `/details/${slug}`
}

/**
 * Returns a deterministic React key for a project list item.
 */
export function getProjectKey(project: Project, index: number): string {
  return project._id || project.id || `${project.title || 'project'}-${index}`
}

/**
 * Resolves the primary thumbnail image URL if present and non-empty.
 */
export function getProjectThumbnail(project: Project): string | undefined {
  const src = (project.thumbnail || project.image || '').trim()
  return src.length > 0 ? src : undefined
}

/**
 * Resolves the full project description safely.
 */
export function getProjectDescription(project: Project): string {
  return (project.fullDescription || project.description || '').trim()
}

/**
 * Extracts a clean, concise showcase excerpt without awkward mid-word truncation.
 */
export function getShortDescription(desc: string): string {
  const normalized = desc.trim()
  if (!normalized) return ''

  const firstSentenceMatch = normalized.match(/^[^.!?]+[.!?]/)
  const firstSentence = firstSentenceMatch ? firstSentenceMatch[0].trim() : ''

  if (firstSentence.length >= 30 && firstSentence.length <= 180) {
    return firstSentence
  }

  if (normalized.length <= 165) {
    return normalized
  }

  const slice = normalized.slice(0, 165)
  const lastSpace = slice.lastIndexOf(' ')
  const cleanCut = lastSpace > 100 ? slice.slice(0, lastSpace) : slice
  return `${cleanCut.trimEnd()}...`
}

/**
 * Formats 1-based showcase indices as zero-padded two-digit strings ("01", "02", ..., "10").
 */
export function formatShowcaseIndex(oneBasedIndex: number): string {
  return String(oneBasedIndex).padStart(2, '0')
}

/**
 * Parses an optional featuredOrder value into a finite number or null.
 */
function parseFeaturedOrder(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const num = Number(value)
    return Number.isFinite(num) ? num : null
  }
  return null
}

/**
 * Orders projects so records with a valid numeric `featuredOrder` appear first
 * in ascending priority, while remaining records preserve their original database order.
 * Fully backward-compatible when `featuredOrder` is absent.
 */
export function sortProjectsByFeaturedOrder(projects: Project[]): Project[] {
  if (!Array.isArray(projects) || projects.length <= 1) {
    return Array.isArray(projects) ? projects : []
  }

  return projects
    .map((project, originalIndex) => ({
      project,
      originalIndex,
      priority: parseFeaturedOrder(project.featuredOrder),
    }))
    .sort((a, b) => {
      if (a.priority !== null && b.priority !== null) {
        if (a.priority !== b.priority) return a.priority - b.priority
        return a.originalIndex - b.originalIndex
      }
      if (a.priority !== null) return -1
      if (b.priority !== null) return 1
      return a.originalIndex - b.originalIndex
    })
    .map((entry) => entry.project)
}
