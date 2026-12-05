import mockVideos from '../data/mockVideos.js'

const PAGE_CACHE_PREFIX = 'pkspeaks_page_cache_v3:'
const FASTEST_INSTANCE_KEY = 'pkspeaks_fastest_instance_v1'
const CACHE_TTL_MS = 15 * 60 * 1000 // 15 minutes
const REQUEST_TIMEOUT_MS = 3500 // strict 3.5-second timeout

export const PIPED_INSTANCES = [
  { type: 'piped', baseUrl: 'https://pipedapi.kavin.rocks', label: 'kavin.rocks' },
  { type: 'piped', baseUrl: 'https://pipedapi.projectsegfau.lt', label: 'projectsegfau.lt' },
  { type: 'piped', baseUrl: 'https://pipedapi.syncpundit.io', label: 'syncpundit.io' },
  { type: 'piped', baseUrl: 'https://pipedapi.leptons.xyz', label: 'leptons.xyz' },
  { type: 'piped', baseUrl: 'https://api.piped.private.coffee', label: 'private.coffee' },
  { type: 'piped', baseUrl: 'https://pipedapi.privacy.com.de', label: 'privacy.com.de' },
  { type: 'piped', baseUrl: 'https://pipedapi.adminforge.de', label: 'adminforge.de' },
  { type: 'piped', baseUrl: 'https://pipedapi.yt', label: 'piped.yt' },
]

export const INVIDIOUS_INSTANCES = [
  { type: 'invidious', baseUrl: 'https://inv.nadeko.net', label: 'nadeko.net' },
  { type: 'invidious', baseUrl: 'https://invidious.nerdvpn.de', label: 'nerdvpn.de' },
  { type: 'invidious', baseUrl: 'https://invidious.tiekoetter.com', label: 'tiekoetter.com' },
]

const ALL_PROXY_INSTANCES = [...PIPED_INSTANCES, ...INVIDIOUS_INSTANCES]

const PIPED_PAGE_MODIFIERS = [
  '',
  ' interview',
  ' speech',
  ' press conference',
  ' podcast',
  ' bihar',
  ' jan suraaj',
  ' latest',
]

export const FORMAT_OPTIONS = [
  'All',
  'Full Interviews',
  'Media Bytes',
  'Speeches & Rallies',
  'Podcasts',
  'Press Conferences',
]

export const LANGUAGE_OPTIONS = ['All', 'Hindi', 'English', 'Bhojpuri']

export const YEAR_OPTIONS = ['All Years', '2026', '2025', '2024', '2023', 'Older']

export const TOPIC_PILLS = [
  'Jan Suraaj',
  'Bihar Politics',
  'Election Strategy',
  'Governance',
  'Youth & Employment',
]

export const SORT_OPTIONS = [
  { value: 'latest', label: 'Latest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'most_viewed', label: 'Most Viewed' },
  { value: 'duration', label: 'Duration' },
]

export const DURATION_OPTIONS = [
  { value: 'all', label: 'All Lengths' },
  { value: 'quick', label: 'Quick Bytes (< 10m)' },
  { value: 'standard', label: 'Standard (10–30m)' },
  { value: 'deep', label: 'Deep Dives (30m+)' },
]

export const WATCH_STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'unwatched', label: 'Unwatched' },
  { value: 'watched', label: 'Watched' },
]

export const MIN_VIEWS_OPTIONS = [
  { value: '0', label: 'Any Views', min: 0 },
  { value: '100000', label: '100K+', min: 100_000 },
  { value: '500000', label: '500K+', min: 500_000 },
  { value: '1000000', label: '1M+ Viral', min: 1_000_000 },
]

export const TIMEFRAME_OPTIONS = [
  { value: 'all', label: 'All Time', days: 0 },
  { value: '7d', label: 'Past 7 Days', days: 7 },
  { value: '30d', label: 'Past 30 Days', days: 30 },
  { value: '6m', label: 'Past 6 Months', days: 180 },
]

export const SOURCE_FILTER_OPTIONS = [
  { value: 'all', label: 'All Videos' },
  { value: 'playable', label: 'In-App Player' },
  { value: 'live', label: 'Live Search' },
  { value: 'curated', label: 'Curated Archive' },
]

let memoryFastestInstance = null

function getFastestInstance() {
  if (memoryFastestInstance) return memoryFastestInstance
  try {
    const raw = sessionStorage.getItem(FASTEST_INSTANCE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.baseUrl && parsed?.type) {
      memoryFastestInstance = parsed
      return parsed
    }
  } catch {
    // Ignore storage errors
  }
  return null
}

function setFastestInstance(instance) {
  memoryFastestInstance = instance
  try {
    sessionStorage.setItem(FASTEST_INSTANCE_KEY, JSON.stringify(instance))
  } catch {
    // Ignore storage errors
  }
}

function clearFastestInstance() {
  memoryFastestInstance = null
  try {
    sessionStorage.removeItem(FASTEST_INSTANCE_KEY)
  } catch {
    // Ignore storage errors
  }
}

/**
 * Format duration in seconds into H:MM:SS or M:SS.
 */
export function formatDurationSeconds(totalSeconds = 0) {
  const secNum = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  if (secNum <= 0) return ''
  const hours = Math.floor(secNum / 3600)
  const minutes = Math.floor((secNum % 3600) / 60)
  const seconds = secNum % 60
  const paddedSec = String(seconds).padStart(2, '0')
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, '0')}:${paddedSec}`
  }
  return `${minutes}:${paddedSec}`
}

/**
 * Parse colon-separated duration string (e.g. "1:25:27" or "28:15") into seconds.
 */
export function parseDurationString(durationStr = '') {
  if (typeof durationStr !== 'string' || !durationStr.trim()) return 0
  const parts = durationStr.trim().split(':').map((n) => parseInt(n, 10))
  if (parts.some((n) => Number.isNaN(n))) return 0
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  if (parts.length === 1) return parts[0]
  return 0
}

/**
 * Resolve total duration seconds from a video object (supporting durationSeconds, MM:SS, HH:MM:SS).
 */
export function getVideoDurationSeconds(video) {
  if (!video) return 0
  if (typeof video.durationSeconds === 'number' && video.durationSeconds > 0) {
    return video.durationSeconds
  }
  return parseDurationString(video.duration || video.durationFormatted || '')
}

/**
 * Check whether a video matches a Smart Duration Quick Filter value.
 */
export function matchesDurationFilter(video, durationFilter = 'all') {
  if (!durationFilter || durationFilter === 'all') return true
  const seconds = getVideoDurationSeconds(video)
  if (seconds <= 0) return false
  if (durationFilter === 'quick') return seconds < 600
  if (durationFilter === 'standard') return seconds >= 600 && seconds <= 1800
  if (durationFilter === 'deep') return seconds > 1800
  return true
}

/**
 * Check whether a video matches a rolling recency timeframe ('all' | '7d' | '30d' | '6m').
 */
export function matchesTimeframeFilter(video, timeframe = 'all') {
  if (!timeframe || timeframe === 'all') return true
  const opt = TIMEFRAME_OPTIONS.find((item) => item.value === timeframe)
  if (!opt || opt.days <= 0) return true
  const publishedMs = new Date(video?.publishedAt || 0).getTime()
  if (Number.isNaN(publishedMs) || publishedMs <= 0) return false
  const cutoffMs = Date.now() - opt.days * 24 * 60 * 60 * 1000
  return publishedMs >= cutoffMs
}

/**
 * Format raw numeric view count cleanly (e.g. 1240000 -> "1.2M views").
 */
export function formatViews(views = 0) {
  const num = Number(views) || 0
  if (num <= 0) return ''
  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace(/\.0$/, '')
    return `${val}M views`
  }
  if (num >= 1_000) {
    const val = (num / 1_000).toFixed(1).replace(/\.0$/, '')
    return `${val}K views`
  }
  return `${num.toLocaleString()} views`
}

/**
 * Format ISO publish date to editorial style (e.g. "Sep 18, 2026").
 */
export function formatPublishDate(isoDate) {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function parseRelativeOrTimestampDate(timestampMs, relativeText = '') {
  if (typeof timestampMs === 'number' && timestampMs > 0) {
    const d = new Date(timestampMs)
    if (!Number.isNaN(d.getTime())) return d.toISOString()
  }

  const text = String(relativeText || '').toLowerCase()
  const now = Date.now()
  const match = text.match(/(\d+)\s+(second|minute|hour|day|week|month|year)/)
  if (match) {
    const qty = parseInt(match[1], 10)
    const unit = match[2]
    const msMap = {
      second: 1000,
      minute: 60 * 1000,
      hour: 3600 * 1000,
      day: 24 * 3600 * 1000,
      week: 7 * 24 * 3600 * 1000,
      month: 30 * 24 * 3600 * 1000,
      year: 365 * 24 * 3600 * 1000,
    }
    return new Date(now - qty * (msMap[unit] || 0)).toISOString()
  }

  return new Date(now).toISOString()
}

function extractYouTubeIdFromUrl(url = '') {
  const match = String(url).match(
    /(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([a-zA-Z0-9_-]{11})/,
  )
  return match ? match[1] : null
}

function inferCategory(title = '', description = '', durationSeconds = 0) {
  const titleLower = title.toLowerCase()
  const combined = `${title} ${description}`.toLowerCase()

  if (
    titleLower.includes('press conference') ||
    titleLower.includes('media briefing') ||
    /\bpc\b/.test(titleLower)
  ) {
    return 'Press Conferences'
  }
  if (
    titleLower.includes('podcast') ||
    titleLower.includes('unfiltered') ||
    titleLower.includes('figuring out') ||
    titleLower.includes('smita prakash') ||
    titleLower.includes('ranveer') ||
    titleLower.includes('beerbiceps')
  ) {
    return 'Podcasts'
  }
  if (
    titleLower.includes('rally') ||
    titleLower.includes('speech') ||
    titleLower.includes('sabha') ||
    titleLower.includes('padayatra') ||
    titleLower.includes('address') ||
    titleLower.includes('assembly')
  ) {
    return 'Speeches & Rallies'
  }
  if (
    titleLower.includes('interview') ||
    titleLower.includes('exclusive') ||
    titleLower.includes('conclave') ||
    titleLower.includes('jamghat') ||
    combined.includes('full interview')
  ) {
    return 'Full Interviews'
  }
  if (durationSeconds >= 900) {
    return 'Full Interviews'
  }
  return 'Media Bytes'
}

function inferLanguage(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase()

  if (text.includes('bhojpuri') || text.includes('भोजपुरी')) {
    return 'Bhojpuri'
  }
  if (
    /[\u0900-\u097F]/.test(`${title} ${description}`) ||
    /\b(aur|mein|hai|kya|nahi|ka|ki|ke|par|se|baat|samvad|charcha|badlav|rozgar|yuva|chunav|sarkar|janta|bawaal|dhamaal|kaun|kaise)\b/i.test(
      text,
    )
  ) {
    return 'Hindi'
  }
  return 'English'
}

function inferTopics(title = '', description = '') {
  const text = `${title} ${description}`.toLowerCase()
  const topics = []

  if (text.includes('jan suraaj') || text.includes('padayatra') || text.includes('जन सुराज')) {
    topics.push('Jan Suraaj')
  }
  if (text.includes('bihar') || text.includes('patna') || text.includes('nitish') || text.includes('बिहार')) {
    topics.push('Bihar Politics')
  }
  if (
    text.includes('election') ||
    text.includes('strategy') ||
    text.includes('vote') ||
    text.includes('seat') ||
    text.includes('poll') ||
    text.includes('alliance')
  ) {
    topics.push('Election Strategy')
  }
  if (
    text.includes('youth') ||
    text.includes('job') ||
    text.includes('employment') ||
    text.includes('rozgar') ||
    text.includes('migration') ||
    text.includes('student')
  ) {
    topics.push('Youth & Employment')
  }
  if (
    text.includes('governance') ||
    text.includes('budget') ||
    text.includes('education') ||
    text.includes('policy') ||
    text.includes('reform') ||
    text.includes('delimitation') ||
    text.includes('bill')
  ) {
    topics.push('Governance')
  }

  if (topics.length === 0) {
    topics.push('Bihar Politics', 'Jan Suraaj')
  }
  return topics
}

const PRIORITY_EVENT_KEYWORDS = [
  'Delimitation',
  'Lok Sabha',
  'Jan Suraaj',
  'Padayatra',
  'Assembly',
  'Opposition',
  'Alliance',
  'Funding',
  'Education',
  'Migration',
  'Employment',
  'BPSC',
  '2029',
  '2024',
  'Bihar',
]

const TITLE_STOPWORDS = new Set([
  'prashant',
  'kishor',
  'interview',
  'exclusive',
  'unfiltered',
  'podcast',
  'latest',
  'video',
  'watch',
  'about',
  'questions',
  'tough',
  'takes',
  'speaks',
  'politics',
  'political',
  'strategy',
  'vision',
  'outlook',
  'trends',
  'their',
  'there',
  'where',
  'which',
  'first',
  'after',
  'before',
  'under',
  'through',
  'between',
  'against',
  'stepping',
  'archive',
])

/**
 * Detect whether a featured video's core event/topic is covered by 2+ distinct outlets
 * in the current video feed. Returns { keyword, outletCount } or null.
 */
export function detectHotTopicCoverage(featuredVideo, allVideos = []) {
  if (!featuredVideo || !Array.isArray(allVideos) || allVideos.length < 2) {
    return null
  }

  const featuredTitle = String(featuredVideo.title || '')
  const featuredText = `${featuredTitle} ${featuredVideo.description || ''}`.toLowerCase()

  const candidates = []
  for (const kw of PRIORITY_EVENT_KEYWORDS) {
    if (featuredText.includes(kw.toLowerCase())) {
      candidates.push({ keyword: kw, isPriority: true })
    }
  }

  // Also check distinct title words >= 5 chars not in stopwords
  const titleWords = featuredTitle.match(/[A-Za-z0-9]{5,}/g) || []
  for (const rawWord of titleWords) {
    const lower = rawWord.toLowerCase()
    if (TITLE_STOPWORDS.has(lower)) continue
    if (candidates.some((c) => c.keyword.toLowerCase() === lower)) continue
    candidates.push({ keyword: rawWord, isPriority: false })
  }

  let bestMatch = null

  for (const candidate of candidates) {
    const kwLower = candidate.keyword.toLowerCase()
    const outlets = new Set()

    for (const v of allVideos) {
      const hay = `${v.title || ''} ${v.description || ''} ${(v.topics || []).join(' ')}`.toLowerCase()
      if (!hay.includes(kwLower)) continue
      const ch = (v.channelName || v.channelTitle || '').trim().toLowerCase()
      if (ch) outlets.add(ch)
    }

    if (outlets.size >= 2) {
      // Prefer specific priority keywords when available, or highest multi-outlet count
      if (
        !bestMatch ||
        (candidate.isPriority && !bestMatch.isPriority) ||
        (candidate.isPriority === bestMatch.isPriority && outlets.size > bestMatch.outletCount)
      ) {
        bestMatch = {
          keyword: candidate.keyword,
          outletCount: outlets.size,
          isPriority: candidate.isPriority,
        }
      }
      // If we already found a specific non-Bihar/Jan Suraaj event keyword with 2+ outlets, prefer specificity
      if (
        candidate.isPriority &&
        kwLower !== 'bihar' &&
        kwLower !== 'jan suraaj'
      ) {
        return {
          keyword: candidate.keyword,
          outletCount: outlets.size,
        }
      }
    }
  }

  return bestMatch
    ? { keyword: bestMatch.keyword, outletCount: bestMatch.outletCount }
    : null
}

function isDirectYouTubeImageUrl(url = '') {
  return /^https?:\/\/(i\d?\.)?ytimg\.com\/vi\//i.test(String(url).trim())
}

function resolveThumbnailUrl(item, youtubeId) {
  const raw = String(item.thumbnailUrl || item.thumbnail || '').trim()
  // Normalize relative Invidious paths like "/vi/<id>/hqdefault.jpg"
  const candidate = raw.startsWith('/vi/') ? `https://i.ytimg.com${raw}` : raw
  const isBareYtimg = /^https?:\/\/(i\.)?ytimg\.com\/?$/i.test(candidate)
  const isValidUrl = /^https?:\/\//i.test(candidate) || candidate.startsWith('data:')

  if (candidate && isValidUrl && !isBareYtimg) {
    return candidate
  }
  if (youtubeId) {
    return `https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`
  }
  return ''
}

/**
 * Normalize curated mockVideos, Piped items, or Invidious items into our unified schema.
 */
export function normalizeVideo(item) {
  const youtubeId =
    item.youtubeId ?? (/^[a-zA-Z0-9_-]{11}$/.test(item.id || '') ? item.id : null)
  const rawDuration = item.durationFormatted ?? item.duration ?? ''
  const durationSeconds =
    typeof item.durationSeconds === 'number'
      ? item.durationSeconds
      : typeof item.duration === 'number'
        ? item.duration
        : parseDurationString(rawDuration)

  const durationFormatted =
    typeof rawDuration === 'string' && rawDuration.trim()
      ? rawDuration
      : formatDurationSeconds(durationSeconds)

  const publishedDate = item.publishedAt ? new Date(item.publishedAt) : null
  const validIso =
    publishedDate && !Number.isNaN(publishedDate.getTime())
      ? publishedDate.toISOString()
      : new Date().toISOString()

  const thumbnailUrl = resolveThumbnailUrl(item, youtubeId)
  const channelTitle = item.channelTitle || item.channelName || 'YouTube'
  const category = item.category || item.format || 'Media Bytes'
  const viewCount = Number(item.viewCount ?? item.views ?? 0)
  const year = item.year || String(new Date(validIso).getFullYear())

  return {
    id: item.id,
    youtubeId,
    isMock: Boolean(item.isMock ?? false),
    sourceType: item.sourceType || 'curated',
    title: item.title || 'Untitled Video',
    description: item.description || '',
    channelTitle,
    channelName: channelTitle,
    publishedAt: validIso,
    durationSeconds,
    duration: durationFormatted,
    durationFormatted,
    viewCount,
    views: viewCount,
    category,
    format: category,
    language: item.language || 'Hindi',
    year,
    topics: Array.isArray(item.topics) ? item.topics : [],
    thumbnail: thumbnailUrl,
    thumbnailUrl,
  }
}

export const normalizedMockVideos = mockVideos.map((item) =>
  normalizeVideo({ ...item, isMock: true, sourceType: 'curated' }),
)

function readPageCache(cacheKey) {
  try {
    const raw = sessionStorage.getItem(PAGE_CACHE_PREFIX + cacheKey)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed || !Array.isArray(parsed.videos)) return null
    if (Date.now() - parsed.timestamp > CACHE_TTL_MS) {
      sessionStorage.removeItem(PAGE_CACHE_PREFIX + cacheKey)
      return null
    }
    return parsed
  } catch {
    return null
  }
}

function writePageCache(cacheKey, payload) {
  try {
    sessionStorage.setItem(
      PAGE_CACHE_PREFIX + cacheKey,
      JSON.stringify({
        timestamp: Date.now(),
        ...payload,
      }),
    )
  } catch {
    // Ignore sessionStorage quota errors gracefully
  }
}

async function fetchJsonWithTimeout(url, timeoutMs = REQUEST_TIMEOUT_MS) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const res = await fetch(url, { signal: controller.signal })
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }
    return await res.json()
  } finally {
    clearTimeout(timer)
  }
}

function mapPipedStream(stream) {
  if (!stream || (stream.type && stream.type !== 'stream')) return null
  const videoId = extractYouTubeIdFromUrl(stream.url)
  if (!videoId) return null

  const durationSeconds = Number(stream.duration) || 0
  const title = (stream.title || '').trim()
  const description = (stream.shortDescription || '').trim()
  const publishedAt = parseRelativeOrTimestampDate(stream.uploaded, stream.uploadedDate)

  return normalizeVideo({
    id: videoId,
    youtubeId: videoId,
    isMock: false,
    sourceType: 'piped',
    title,
    description:
      description ||
      `${stream.uploaderName || 'YouTube'} video featuring Prashant Kishor.`,
    channelTitle: stream.uploaderName || 'YouTube',
    publishedAt,
    durationSeconds,
    duration: formatDurationSeconds(durationSeconds),
    viewCount: Number(stream.views) || 0,
    category: inferCategory(title, description, durationSeconds),
    language: inferLanguage(title, description),
    year: String(new Date(publishedAt).getFullYear()),
    topics: inferTopics(title, description),
    thumbnail: isDirectYouTubeImageUrl(stream.thumbnail)
      ? stream.thumbnail
      : `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
  })
}

function mapInvidiousItem(item) {
  if (!item || (item.type && item.type !== 'video')) return null
  const videoId = item.videoId
  if (!videoId || !/^[a-zA-Z0-9_-]{11}$/.test(videoId)) return null

  const durationSeconds = Number(item.lengthSeconds) || 0
  const title = (item.title || '').trim()
  const description = (item.description || '').trim()
  const publishedMs = item.published ? Number(item.published) * 1000 : 0
  const publishedAt = parseRelativeOrTimestampDate(publishedMs, item.publishedText)

  const rawThumb =
    (item.videoThumbnails || []).find((t) => t.quality === 'maxresdefault')?.url ||
    (item.videoThumbnails || []).find((t) => t.quality === 'high')?.url ||
    ''
  const normalizedThumb = rawThumb.startsWith('/vi/')
    ? `https://i.ytimg.com${rawThumb}`
    : rawThumb
  const bestThumb = isDirectYouTubeImageUrl(normalizedThumb)
    ? normalizedThumb
    : `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`

  return normalizeVideo({
    id: videoId,
    youtubeId: videoId,
    isMock: false,
    sourceType: 'invidious',
    title,
    description:
      description || `${item.author || 'YouTube'} video featuring Prashant Kishor.`,
    channelTitle: item.author || 'YouTube',
    publishedAt,
    durationSeconds,
    duration: formatDurationSeconds(durationSeconds),
    viewCount: Number(item.viewCount) || 0,
    category: inferCategory(title, description, durationSeconds),
    language: inferLanguage(title, description),
    year: String(new Date(publishedAt).getFullYear()),
    topics: inferTopics(title, description),
    thumbnail: bestThumb,
  })
}

export function buildEffectiveQuery(customQuery = '') {
  const trimmed = String(customQuery || '').trim()
  if (!trimmed) return 'Prashant Kishor'
  const lower = trimmed.toLowerCase()
  if (lower.includes('prashant') || lower.includes('jan suraaj')) {
    return trimmed
  }
  return `Prashant Kishor ${trimmed}`
}

export function getPipedQueryForPage(baseQuery, page = 1) {
  const idx = Math.max(0, page - 1)
  const modifier = PIPED_PAGE_MODIFIERS[idx % PIPED_PAGE_MODIFIERS.length]
  const cycle = Math.floor(idx / PIPED_PAGE_MODIFIERS.length)
  if (cycle > 0) {
    return `${baseQuery}${modifier} ${2026 - cycle}`.trim()
  }
  return `${baseQuery}${modifier}`.trim()
}

async function queryInstance(instance, baseQuery, page) {
  if (instance.type === 'piped') {
    const pagedQuery = getPipedQueryForPage(baseQuery, page)
    const url = `${instance.baseUrl}/search?q=${encodeURIComponent(
      pagedQuery,
    )}&filter=videos`
    const data = await fetchJsonWithTimeout(url, REQUEST_TIMEOUT_MS)
    const items = Array.isArray(data?.items) ? data.items : []
    const videos = items.map(mapPipedStream).filter(Boolean)
    if (videos.length === 0) {
      throw new Error(`Empty Piped response from ${instance.label}`)
    }
    return { videos, instance }
  }

  // Invidious native pagination
  const url = `${instance.baseUrl}/api/v1/search?q=${encodeURIComponent(
    baseQuery,
  )}&type=video&page=${page}`
  const data = await fetchJsonWithTimeout(url, REQUEST_TIMEOUT_MS)
  if (!Array.isArray(data)) {
    throw new Error(`Invalid Invidious response from ${instance.label}`)
  }
  const videos = data.map(mapInvidiousItem).filter(Boolean)
  if (videos.length === 0) {
    throw new Error(`Empty Invidious response from ${instance.label}`)
  }
  return { videos, instance }
}

/**
 * Race instances in parallel waves of 3 using Promise.any so the fastest server wins immediately.
 */
async function raceInstancesInWaves(instances, waveSize, workerFn) {
  for (let i = 0; i < instances.length; i += waveSize) {
    const wave = instances.slice(i, i + waveSize)
    try {
      return await Promise.any(wave.map((inst) => workerFn(inst)))
    } catch {
      // All instances in this wave failed/timed out; continue to next wave
    }
  }
  throw new Error('All proxy instance waves failed')
}

/**
 * Deduplicate and merge video lists by `id`, preferring richer curated metadata
 * when an item appears in both curated archive and live search.
 */
export function mergeUniqueVideos(existingList = [], incomingList = []) {
  const byKey = new Map()

  for (const item of existingList) {
    const key = item?.youtubeId || item?.id
    if (key) byKey.set(key, item)
  }

  for (const incoming of incomingList) {
    const key = incoming?.youtubeId || incoming?.id
    if (!key) continue
    const prev = byKey.get(key)
    if (!prev) {
      byKey.set(key, incoming)
      continue
    }

    byKey.set(key, {
      ...prev,
      ...incoming,
      id: prev.id,
      duration: incoming.duration || prev.duration,
      durationFormatted: incoming.durationFormatted || prev.durationFormatted,
      durationSeconds: incoming.durationSeconds || prev.durationSeconds,
      viewCount: incoming.viewCount || prev.viewCount,
      views: incoming.views || prev.views,
      description:
        incoming.description && incoming.description.length > prev.description.length
          ? incoming.description
          : prev.description,
      topics: prev.topics?.length ? prev.topics : incoming.topics,
    })
  }

  return Array.from(byKey.values())
}

/**
 * Fast, key-free paginated YouTube video fetcher (`fetchVideos(customQuery = '', page = 1)`).
 * Races Piped & Invidious instances in parallel waves of 3 with a strict 3.5s timeout,
 * remembers the fastest working instance, caches pages in sessionStorage, and merges
 * mockVideos on page 1 as an always-available base/fallback layer.
 */
export async function fetchVideos(customQuery = '', page = 1) {
  const effectiveQuery = buildEffectiveQuery(customQuery)
  const pageNum = Math.max(1, Number(page) || 1)
  const cacheKey = `${effectiveQuery.toLowerCase()}::p${pageNum}`

  const cached = readPageCache(cacheKey)
  if (cached) {
    return {
      videos: cached.videos,
      page: pageNum,
      source: cached.source || 'live',
      instanceLabel: cached.instanceLabel || '',
      cached: true,
    }
  }

  let liveVideos = []
  let source = 'curated'
  let instanceLabel = ''

  // 1. Try remembered fastest instance first for instant subsequent loads
  const fastest = getFastestInstance()
  let resolvedResult = null

  if (fastest) {
    try {
      resolvedResult = await queryInstance(fastest, effectiveQuery, pageNum)
    } catch {
      clearFastestInstance()
    }
  }

  // 2. Otherwise race public instances in parallel waves of 3
  if (!resolvedResult) {
    const remaining = fastest
      ? ALL_PROXY_INSTANCES.filter((inst) => inst.baseUrl !== fastest.baseUrl)
      : ALL_PROXY_INSTANCES

    try {
      resolvedResult = await raceInstancesInWaves(remaining, 3, (inst) =>
        queryInstance(inst, effectiveQuery, pageNum),
      )
      setFastestInstance(resolvedResult.instance)
    } catch {
      resolvedResult = null
    }
  }

  if (resolvedResult) {
    liveVideos = resolvedResult.videos
    source = resolvedResult.instance.type
    instanceLabel = resolvedResult.instance.label
  }

  // Merge curated archive on page 1 (and fall back cleanly if offline)
  let finalVideos = liveVideos
  if (pageNum === 1) {
    const trimmedCustom = String(customQuery || '').trim().toLowerCase()
    const matchingCurated = trimmedCustom
      ? normalizedMockVideos.filter((v) =>
          [v.title, v.description, v.channelName, ...(v.topics || [])]
            .join(' ')
            .toLowerCase()
            .includes(trimmedCustom),
        )
      : normalizedMockVideos

    finalVideos = mergeUniqueVideos(matchingCurated, liveVideos)
  }

  const payload = {
    videos: finalVideos,
    page: pageNum,
    source: liveVideos.length > 0 ? source : 'curated',
    instanceLabel,
    cached: false,
  }

  // Cache when we got live results (don't lock out live retries if offline on page 1)
  if (liveVideos.length > 0) {
    writePageCache(cacheKey, payload)
  }

  return payload
}
