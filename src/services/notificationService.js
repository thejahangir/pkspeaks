const SEEN_IDS_KEY = 'pkspeaks_seen_ids'
const NOTIFICATIONS_KEY = 'pkspeaks_notifications'
const BROWSER_ALERTS_KEY = 'pkspeaks_browser_alerts'
const MAX_NOTIFICATIONS = 25

/**
 * Format an ISO date string as compact relative time (e.g., "2h ago", "3d ago").
 */
export function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Recently'
  const ts = new Date(isoDate).getTime()
  if (Number.isNaN(ts)) return 'Recently'

  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  const diffDays = Math.floor(diffHr / 24)
  if (diffDays < 30) return `${diffDays}d ago`
  const diffMonths = Math.floor(diffDays / 30)
  if (diffMonths < 12) return `${diffMonths}mo ago`
  const diffYears = Math.floor(diffMonths / 12)
  return `${diffYears}y ago`
}

/**
 * Classify whether a video matches high-signal notification criteria:
 * 1. Official Jan Suraaj & Press Conferences -> "Press Briefing"
 * 2. Viral / High Views (500,000+) -> "Trending"
 * 3. Major Interviews & Podcasts -> "New Interview" / "New Podcast"
 */
export function classifyVideoAlert(video) {
  if (!video) return null
  const category = video.format || video.category || ''
  const channel = (video.channelName || video.channelTitle || '').toLowerCase()
  const views = Number(video.views ?? video.viewCount ?? 0)

  if (category === 'Press Conferences' || channel.includes('jan suraaj')) {
    return {
      tag: 'Press Briefing',
      reason: 'Official Announcement / Press Briefing',
      priority: 3,
    }
  }

  if (views >= 500_000) {
    return {
      tag: 'Trending',
      reason: 'Trending: Crossed 500K+ views',
      priority: 2,
    }
  }

  if (category === 'Full Interviews') {
    return {
      tag: 'New Interview',
      reason: 'New Full Interview',
      priority: 1,
    }
  }

  if (category === 'Podcasts') {
    return {
      tag: 'New Podcast',
      reason: 'New Podcast',
      priority: 1,
    }
  }

  return null
}

function buildNotificationItem(video, alert) {
  return {
    id: `notif-${video.id}`,
    videoId: video.id,
    title: video.title || 'Untitled Video',
    channelName: video.channelName || video.channelTitle || 'YouTube',
    thumbnailUrl: video.thumbnailUrl || video.thumbnail || '',
    youtubeId: video.youtubeId || null,
    tag: alert.tag,
    reason: alert.reason,
    createdAt: video.publishedAt || new Date().toISOString(),
    read: false,
  }
}

export function loadNotifications() {
  try {
    const raw = localStorage.getItem(NOTIFICATIONS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.slice(0, MAX_NOTIFICATIONS) : []
  } catch {
    return []
  }
}

export function saveNotifications(notifications) {
  try {
    localStorage.setItem(
      NOTIFICATIONS_KEY,
      JSON.stringify(notifications.slice(0, MAX_NOTIFICATIONS)),
    )
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadSeenVideoIds() {
  try {
    const raw = localStorage.getItem(SEEN_IDS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveSeenVideoIds(ids) {
  try {
    localStorage.setItem(SEEN_IDS_KEY, JSON.stringify([...new Set(ids)]))
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBrowserAlertsEnabled() {
  try {
    return localStorage.getItem(BROWSER_ALERTS_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveBrowserAlertsEnabled(enabled) {
  try {
    localStorage.setItem(BROWSER_ALERTS_KEY, enabled ? 'true' : 'false')
  } catch {
    // Ignore storage errors gracefully
  }
}

/**
 * Pick 4 standout videos on a user's very first visit (covering Trending, Press Briefing,
 * Full Interviews, and Podcasts) so the Notification Center is immediately useful.
 */
function pickStandoutInitialNotifications(videos) {
  const sortedByDate = [...videos].sort(
    (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
  )

  const selected = []
  const usedIds = new Set()

  const pickFirstMatch = (predicate, forcedAlert = null) => {
    const match = sortedByDate.find((v) => !usedIds.has(v.id) && predicate(v))
    if (!match) return
    const alert = forcedAlert || classifyVideoAlert(match)
    if (!alert) return
    usedIds.add(match.id)
    selected.push(buildNotificationItem(match, alert))
  }

  // 1. Top Viral / Trending (500K+ views)
  pickFirstMatch(
    (v) => Number(v.views ?? v.viewCount ?? 0) >= 500_000,
    { tag: 'Trending', reason: 'Trending: Crossed 500K+ views' },
  )
  // 2. Official Jan Suraaj / Press Conference
  pickFirstMatch(
    (v) =>
      (v.format || v.category) === 'Press Conferences' ||
      (v.channelName || v.channelTitle || '').toLowerCase().includes('jan suraaj'),
    { tag: 'Press Briefing', reason: 'Official Announcement / Press Briefing' },
  )
  // 3. Major Full Interview
  pickFirstMatch((v) => (v.format || v.category) === 'Full Interviews', {
    tag: 'New Interview',
    reason: 'New Full Interview',
  })
  // 4. Standout Podcast
  pickFirstMatch((v) => (v.format || v.category) === 'Podcasts', {
    tag: 'New Podcast',
    reason: 'New Podcast',
  })

  // Fill up to 4 if any category was absent
  for (const v of sortedByDate) {
    if (selected.length >= 4) break
    if (usedIds.has(v.id)) continue
    const alert = classifyVideoAlert(v)
    if (!alert) continue
    usedIds.add(v.id)
    selected.push(buildNotificationItem(v, alert))
  }

  return selected
}

/**
 * Compare videos against pkspeaks_seen_ids, generate alerts for newly discovered
 * high-signal videos, and persist up to 25 notifications in localStorage.
 */
export function syncNotificationsForVideos(videos = []) {
  if (!Array.isArray(videos) || videos.length === 0) {
    return { notifications: loadNotifications(), newlyGenerated: [] }
  }

  const seenList = loadSeenVideoIds()
  const existingNotifications = loadNotifications()

  // First visit: seed with top 4 standout items and record all current IDs as seen
  if (seenList.length === 0 && existingNotifications.length === 0) {
    const initialItems = pickStandoutInitialNotifications(videos)
    saveNotifications(initialItems)
    saveSeenVideoIds(videos.map((v) => v.id).filter(Boolean))
    return { notifications: initialItems, newlyGenerated: [] }
  }

  const seenSet = new Set(seenList)
  const unseenVideos = videos.filter((v) => v?.id && !seenSet.has(v.id))

  if (unseenVideos.length === 0) {
    return { notifications: existingNotifications, newlyGenerated: [] }
  }

  const newlyGenerated = []
  for (const video of unseenVideos) {
    const alert = classifyVideoAlert(video)
    if (alert) {
      newlyGenerated.push(buildNotificationItem(video, alert))
    }
  }

  // Record all discovered video IDs as seen
  for (const v of unseenVideos) {
    seenSet.add(v.id)
  }
  saveSeenVideoIds(Array.from(seenSet))

  if (newlyGenerated.length === 0) {
    return { notifications: existingNotifications, newlyGenerated: [] }
  }

  // Merge newest first, deduplicate by videoId, cap at 25
  const byVideoId = new Map()
  for (const item of [...newlyGenerated, ...existingNotifications]) {
    if (!byVideoId.has(item.videoId)) {
      byVideoId.set(item.videoId, item)
    }
  }

  const merged = Array.from(byVideoId.values()).slice(0, MAX_NOTIFICATIONS)
  saveNotifications(merged)

  return { notifications: merged, newlyGenerated }
}

/**
 * Trigger native desktop/mobile browser notifications when enabled and permitted.
 */
export function dispatchBrowserNotifications(items = [], onOpenVideoById) {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    window.Notification.permission !== 'granted' ||
    items.length === 0
  ) {
    return
  }

  // Notify for up to 2 highest-signal items at once to avoid notification spam
  const toNotify = items.slice(0, 2)
  for (const item of toNotify) {
    try {
      const notif = new window.Notification(`PKSpeaks • ${item.tag}`, {
        body: `${item.title} — ${item.channelName}`,
        tag: item.id,
      })
      notif.onclick = () => {
        window.focus()
        onOpenVideoById?.(item.videoId)
        notif.close()
      }
    } catch {
      // Ignore environments that block Notification constructor
    }
  }
}
