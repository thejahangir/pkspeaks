import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUp,
  Bookmark,
  ChevronDown,
  Film,
  Loader2,
  RotateCcw,
  X,
} from 'lucide-react'
import { Navbar } from './components/Navbar'
import { FilterBar } from './components/FilterBar'
import { FeaturedHero } from './components/FeaturedHero'
import { VideoCard, VideoCardSkeleton } from './components/VideoCard'
import { VideoModal } from './components/VideoModal'
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
  MIN_VIEWS_OPTIONS,
  SORT_OPTIONS,
  SOURCE_FILTER_OPTIONS,
  TIMEFRAME_OPTIONS,
  WATCH_STATUS_OPTIONS,
  YEAR_OPTIONS,
  detectHotTopicCoverage,
  fetchVideos,
  getVideoDurationSeconds,
  matchesDurationFilter,
  matchesTimeframeFilter,
  mergeUniqueVideos,
  normalizeVideo,
  normalizedMockVideos,
} from './services/youtubeService.js'
import {
  dispatchBrowserNotifications,
  loadBrowserAlertsEnabled,
  saveBrowserAlertsEnabled,
  saveNotifications,
  syncNotificationsForVideos,
} from './services/notificationService.js'

const SAVED_STORAGE_KEY = 'pkspeaks_saved_videos_v1'
const WATCHED_STORAGE_KEY = 'pkspeaks_watched_videos_v1'
const THEME_STORAGE_KEY = 'pkspeaks_theme'
const PAGE_SIZE = 12

function loadIdList(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function getInitialDarkMode() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
  } catch {
    return false
  }
}

function readInitialFiltersFromUrl() {
  const defaults = {
    search: '',
    category: 'All',
    language: 'All',
    year: 'All Years',
    topics: [],
    topicMode: 'all',
    duration: 'all',
    channel: 'All',
    timeframe: 'all',
    source: 'all',
    watch: 'all',
    minViews: '0',
    trending: false,
    sort: 'latest',
    saved: false,
  }

  if (typeof window === 'undefined') return defaults

  const params = new URLSearchParams(window.location.search)

  const search = params.get('search')
  if (search) defaults.search = search

  const category = params.get('category')
  if (category && FORMAT_OPTIONS.includes(category)) {
    defaults.category = category
  }

  const language = params.get('language')
  if (language && LANGUAGE_OPTIONS.includes(language)) {
    defaults.language = language
  }

  const year = params.get('year')
  if (year && YEAR_OPTIONS.includes(year)) {
    defaults.year = year
  }

  const rawTopics = params
    .getAll('topic')
    .flatMap((t) => t.split(','))
    .map((t) => t.trim())
    .filter(Boolean)
  if (rawTopics.length > 0) {
    defaults.topics = [...new Set(rawTopics)]
  }

  const topicMode = params.get('topicMode')
  if (topicMode === 'any' || topicMode === 'all') {
    defaults.topicMode = topicMode
  }

  const duration = params.get('duration')
  if (duration && DURATION_OPTIONS.some((opt) => opt.value === duration)) {
    defaults.duration = duration
  }

  const channel = params.get('channel')
  if (channel) defaults.channel = channel

  const timeframe = params.get('timeframe')
  if (timeframe && TIMEFRAME_OPTIONS.some((opt) => opt.value === timeframe)) {
    defaults.timeframe = timeframe
  }

  const source = params.get('source')
  if (source && SOURCE_FILTER_OPTIONS.some((opt) => opt.value === source)) {
    defaults.source = source
  }

  const watch = params.get('watch')
  if (watch && WATCH_STATUS_OPTIONS.some((opt) => opt.value === watch)) {
    defaults.watch = watch
  }

  const minViews = params.get('minViews')
  if (minViews && MIN_VIEWS_OPTIONS.some((opt) => opt.value === minViews)) {
    defaults.minViews = minViews
  }

  const trending = params.get('trending')
  if (trending === '1' || trending === 'true') {
    defaults.trending = true
  }

  const sort = params.get('sort')
  if (sort && SORT_OPTIONS.some((opt) => opt.value === sort)) {
    defaults.sort = sort
  }

  const saved = params.get('saved')
  if (saved === '1' || saved === 'true') {
    defaults.saved = true
  }

  return defaults
}

export function App() {
  const initialFilters = useMemo(() => readInitialFiltersFromUrl(), [])

  // Theme state (Light Mode by default; manual choices persist in localStorage)
  const [isDark, setIsDark] = useState(getInitialDarkMode)

  // Seed immediately with curated archive so page never starts empty
  const [videos, setVideos] = useState(normalizedMockVideos)
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [isSearchingRemote, setIsSearchingRemote] = useState(false)

  // Pagination state (12 per batch, page 1, 2, 3...)
  const [page, setPage] = useState(1)
  const [searchPage, setSearchPage] = useState(1)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  // Filter & Sort state (hydrated from URL query params)
  const [searchQuery, setSearchQuery] = useState(initialFilters.search)
  const [selectedFormat, setSelectedFormat] = useState(initialFilters.category)
  const [selectedLanguage, setSelectedLanguage] = useState(initialFilters.language)
  const [selectedYear, setSelectedYear] = useState(initialFilters.year)
  const [selectedTopics, setSelectedTopics] = useState(initialFilters.topics)
  const [topicMatchMode, setTopicMatchMode] = useState(initialFilters.topicMode)
  const [selectedDuration, setSelectedDuration] = useState(initialFilters.duration)
  const [selectedChannel, setSelectedChannel] = useState(initialFilters.channel)
  const [selectedTimeframe, setSelectedTimeframe] = useState(initialFilters.timeframe)
  const [selectedSource, setSelectedSource] = useState(initialFilters.source)
  const [watchStatus, setWatchStatus] = useState(initialFilters.watch)
  const [minViews, setMinViews] = useState(initialFilters.minViews)
  const [trendingOnly, setTrendingOnly] = useState(initialFilters.trending)
  const [sortBy, setSortBy] = useState(initialFilters.sort)
  const [showSavedOnly, setShowSavedOnly] = useState(initialFilters.saved)

  // Pick one random Full Interview with a valid thumbnail per page load/refresh
  const [featuredVideoId] = useState(() => {
    const withThumbnails = normalizedMockVideos.filter(
      (v) =>
        v.thumbnailUrl && !v.thumbnailUrl.startsWith('data:image/svg+xml'),
    )
    const sourcePool =
      withThumbnails.length > 0 ? withThumbnails : normalizedMockVideos
    const fullInterviews = sourcePool.filter(
      (v) => (v.format || v.category) === 'Full Interviews',
    )
    const pool = fullInterviews.length > 0 ? fullInterviews : sourcePool
    if (pool.length === 0) return null
    return pool[Math.floor(Math.random() * pool.length)].id
  })

  // Bookmarks, Watched history, Notifications, Active Modal & Scroll-to-top
  const [savedIds, setSavedIds] = useState(() => loadIdList(SAVED_STORAGE_KEY))
  const [watchedIds, setWatchedIds] = useState(() => loadIdList(WATCHED_STORAGE_KEY))
  const [notifications, setNotifications] = useState(
    () => syncNotificationsForVideos(normalizedMockVideos).notifications,
  )
  const [browserAlertsEnabled, setBrowserAlertsEnabled] = useState(
    loadBrowserAlertsEnabled,
  )
  const [activeVideo, setActiveVideo] = useState(null)
  const [showBackToTop, setShowBackToTop] = useState(false)

  const latestSearchRef = useRef('')
  const searchInputRef = useRef(null)
  const videosRef = useRef(videos)
  videosRef.current = videos
  const browserAlertsRef = useRef(browserAlertsEnabled)
  browserAlertsRef.current = browserAlertsEnabled

  // Sync .dark class on <html>
  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [isDark])

  // Sync active filters to browser URL query parameters without reload
  useEffect(() => {
    if (typeof window === 'undefined') return
    const params = new URLSearchParams()

    const trimmedSearch = searchQuery.trim()
    if (trimmedSearch) params.set('search', trimmedSearch)
    if (selectedFormat !== 'All') params.set('category', selectedFormat)
    if (selectedLanguage !== 'All') params.set('language', selectedLanguage)
    if (selectedYear !== 'All Years') params.set('year', selectedYear)
    if (selectedTopics.length > 0) params.set('topic', selectedTopics.join(','))
    if (topicMatchMode !== 'all') params.set('topicMode', topicMatchMode)
    if (selectedDuration !== 'all') params.set('duration', selectedDuration)
    if (selectedChannel !== 'All') params.set('channel', selectedChannel)
    if (selectedTimeframe !== 'all') params.set('timeframe', selectedTimeframe)
    if (selectedSource !== 'all') params.set('source', selectedSource)
    if (watchStatus !== 'all') params.set('watch', watchStatus)
    if (minViews !== '0') params.set('minViews', minViews)
    if (trendingOnly) params.set('trending', '1')
    if (sortBy !== 'latest') params.set('sort', sortBy)
    if (showSavedOnly) params.set('saved', '1')
    if (activeVideo?.id) params.set('v', activeVideo.id)

    const queryStr = params.toString()
    const nextUrl = queryStr
      ? `${window.location.pathname}?${queryStr}`
      : window.location.pathname

    window.history.replaceState(null, '', nextUrl)
  }, [
    searchQuery,
    selectedFormat,
    selectedLanguage,
    selectedYear,
    selectedTopics,
    topicMatchMode,
    selectedDuration,
    selectedChannel,
    selectedTimeframe,
    selectedSource,
    watchStatus,
    minViews,
    trendingOnly,
    sortBy,
    showSavedOnly,
    activeVideo,
  ])

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light')
      } catch {
        // Ignore storage errors gracefully
      }
      return next
    })
  }

  const handleOpenVideo = (video) => {
    if (!video) return
    setActiveVideo(video)
    setWatchedIds((prev) => (prev.includes(video.id) ? prev : [...prev, video.id]))
  }

  const processNewNotifications = (incomingVideos) => {
    if (!Array.isArray(incomingVideos) || incomingVideos.length === 0) return
    const { notifications: updatedList, newlyGenerated } =
      syncNotificationsForVideos(incomingVideos)
    setNotifications(updatedList)

    if (browserAlertsRef.current && newlyGenerated.length > 0) {
      dispatchBrowserNotifications(newlyGenerated, (videoId) => {
        const target = videosRef.current.find((v) => v.id === videoId)
        if (target) handleOpenVideo(target)
      })
    }
  }

  const handleSelectNotification = (notifItem) => {
    setNotifications((prev) => {
      const next = prev.map((n) =>
        n.id === notifItem.id ? { ...n, read: true } : n,
      )
      saveNotifications(next)
      return next
    })

    const matched = videos.find(
      (v) => v.id === notifItem.videoId || v.youtubeId === notifItem.youtubeId,
    )
    if (matched) {
      handleOpenVideo(matched)
      return
    }

    handleOpenVideo(
      normalizeVideo({
        id: notifItem.videoId,
        youtubeId: notifItem.youtubeId,
        title: notifItem.title,
        channelTitle: notifItem.channelName,
        thumbnail: notifItem.thumbnailUrl,
        publishedAt: notifItem.createdAt,
        description: notifItem.reason,
      }),
    )
  }

  const handleMarkAllRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }))
      saveNotifications(next)
      return next
    })
  }

  const handleToggleBrowserAlerts = (enabled) => {
    setBrowserAlertsEnabled(enabled)
    saveBrowserAlertsEnabled(enabled)
  }

  // Page 1 background sync via key-free proxy waves + deep-link support
  useEffect(() => {
    let cancelled = false

    const params = new URLSearchParams(window.location.search)
    const requestedId = params.get('v')
    if (requestedId) {
      const preMatched = normalizedMockVideos.find(
        (item) => item.id === requestedId || item.youtubeId === requestedId,
      )
      if (preMatched) handleOpenVideo(preMatched)
    }

    async function loadPageOne() {
      try {
        const res = await fetchVideos('', 1)
        if (cancelled) return

        setVideos((prev) => mergeUniqueVideos(prev, res.videos))
        processNewNotifications(res.videos)

        if (requestedId) {
          const matched = res.videos.find(
            (item) => item.id === requestedId || item.youtubeId === requestedId,
          )
          if (matched) handleOpenVideo(matched)
        }
      } catch {
        // Curated base archive remains visible
      }
    }

    loadPageOne()
    return () => {
      cancelled = true
    }
  }, [])

  // Debounced live search via fetchVideos(customQuery, 1)
  useEffect(() => {
    const trimmed = searchQuery.trim()
    latestSearchRef.current = trimmed
    setVisibleCount(PAGE_SIZE)
    setSearchPage(1)

    if (trimmed.length < 2) {
      setIsSearchingRemote(false)
      return undefined
    }

    let cancelled = false
    const timer = setTimeout(async () => {
      setIsSearchingRemote(true)
      try {
        const res = await fetchVideos(trimmed, 1)
        if (cancelled || latestSearchRef.current !== trimmed) return

        if (res.videos.length > 0) {
          setVideos((prev) => mergeUniqueVideos(prev, res.videos))
          processNewNotifications(res.videos)
        }
      } catch {
        // Client-side search continues seamlessly
      } finally {
        if (!cancelled) setIsSearchingRemote(false)
      }
    }, 400)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [searchQuery])

  // Persist Saved & Watched lists
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedIds))
    } catch {
      // Ignore storage errors gracefully
    }
  }, [savedIds])

  useEffect(() => {
    try {
      localStorage.setItem(WATCHED_STORAGE_KEY, JSON.stringify(watchedIds))
    } catch {
      // Ignore storage errors gracefully
    }
  }, [watchedIds])

  // Global keyboard shortcuts: '/' focuses search input, 'Esc' blurs search if modal closed
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activeVideo) return

      const tag = document.activeElement?.tagName
      const isTyping =
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        document.activeElement?.isContentEditable

      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (
        e.key === 'Escape' &&
        document.activeElement === searchInputRef.current
      ) {
        searchInputRef.current?.blur()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [activeVideo])

  // Show Back-to-Top button after scrolling down 600px
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 600)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleToggleSave = (videoId) => {
    setSavedIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId],
    )
  }

  const handleToggleTopic = (topic) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic],
    )
  }

  const handleSelectSingleTopic = (topic) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedTopics([topic])
  }

  const handleSelectFormat = (format) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedFormat(format)
  }

  const handleSelectLanguage = (lang) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedLanguage(lang)
  }

  const handleSelectYear = (year) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedYear(year)
  }

  const handleSelectDuration = (duration) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedDuration(duration)
  }

  const handleSelectChannel = (channel) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedChannel(channel)
  }

  const handleSelectTimeframe = (timeframe) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedTimeframe(timeframe)
  }

  const handleSelectSource = (source) => {
    setVisibleCount(PAGE_SIZE)
    setSelectedSource(source)
  }

  const handleSelectWatchStatus = (status) => {
    setVisibleCount(PAGE_SIZE)
    setWatchStatus(status)
  }

  const handleSelectMinViews = (viewsKey) => {
    setVisibleCount(PAGE_SIZE)
    setMinViews(viewsKey)
  }

  const handleToggleTrendingOnly = () => {
    setVisibleCount(PAGE_SIZE)
    setTrendingOnly((prev) => !prev)
  }

  const handleClearAllFilters = () => {
    setSearchQuery('')
    setSelectedFormat('All')
    setSelectedLanguage('All')
    setSelectedYear('All Years')
    setSelectedTopics([])
    setTopicMatchMode('all')
    setSelectedDuration('all')
    setSelectedChannel('All')
    setSelectedTimeframe('all')
    setSelectedSource('all')
    setWatchStatus('all')
    setMinViews('0')
    setTrendingOnly(false)
    setSortBy('latest')
    setShowSavedOnly(false)
    setVisibleCount(PAGE_SIZE)
  }

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedFormat !== 'All' ||
    selectedLanguage !== 'All' ||
    selectedYear !== 'All Years' ||
    selectedTopics.length > 0 ||
    selectedDuration !== 'all' ||
    selectedChannel !== 'All' ||
    selectedTimeframe !== 'all' ||
    selectedSource !== 'all' ||
    watchStatus !== 'all' ||
    minViews !== '0' ||
    trendingOnly ||
    sortBy !== 'latest' ||
    showSavedOnly

  const channelOptions = useMemo(() => {
    const counts = new Map()
    for (const v of videos) {
      const ch = (v.channelName || v.channelTitle || '').trim()
      if (ch) counts.set(ch, (counts.get(ch) || 0) + 1)
    }
    return Array.from(counts.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([name, count]) => ({ value: name, label: name, meta: count }))
  }, [videos])

  const filteredVideos = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    const minViewsThreshold = Number(minViews) || 0

    const filtered = videos.filter((video) => {
      if (showSavedOnly && !savedIds.includes(video.id)) {
        return false
      }

      const formatVal = video.format || video.category
      if (selectedFormat !== 'All' && formatVal !== selectedFormat) {
        return false
      }

      if (selectedLanguage !== 'All' && video.language !== selectedLanguage) {
        return false
      }

      if (selectedChannel !== 'All') {
        const ch = (video.channelName || video.channelTitle || '').trim()
        if (ch !== selectedChannel) return false
      }

      if (!matchesTimeframeFilter(video, selectedTimeframe)) {
        return false
      }

      if (selectedSource === 'playable' && !video.youtubeId) {
        return false
      }
      if (
        selectedSource === 'live' &&
        video.sourceType !== 'piped' &&
        video.sourceType !== 'invidious'
      ) {
        return false
      }
      if (selectedSource === 'curated' && video.sourceType !== 'curated') {
        return false
      }

      if (watchStatus === 'watched' && !watchedIds.includes(video.id)) {
        return false
      }
      if (watchStatus === 'unwatched' && watchedIds.includes(video.id)) {
        return false
      }

      if (minViewsThreshold > 0) {
        const vCount = Number(video.views ?? video.viewCount ?? 0)
        if (vCount < minViewsThreshold) return false
      }

      if (trendingOnly) {
        const vCount = Number(video.views ?? video.viewCount ?? 0)
        if (vCount < 500_000) return false
      }

      if (selectedYear !== 'All Years') {
        const publishYear = Number(
          video.year || new Date(video.publishedAt).getFullYear(),
        )
        if (selectedYear === 'Older') {
          if (publishYear > 2022) return false
        } else if (String(publishYear) !== selectedYear) {
          return false
        }
      }

      if (!matchesDurationFilter(video, selectedDuration)) {
        return false
      }

      if (selectedTopics.length > 0) {
        const videoTopics = video.topics || []
        const matchesTopics =
          topicMatchMode === 'any'
            ? selectedTopics.some((t) => videoTopics.includes(t))
            : selectedTopics.every((t) => videoTopics.includes(t))
        if (!matchesTopics) return false
      }

      if (query) {
        const haystack = [
          video.title,
          video.description,
          video.channelName || video.channelTitle,
          ...(video.topics || []),
        ]
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(query)) return false
      }

      return true
    })

    const sorted = [...filtered]
    sorted.sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.publishedAt) - new Date(b.publishedAt)
      }
      if (sortBy === 'most_viewed') {
        return (b.views ?? b.viewCount ?? 0) - (a.views ?? a.viewCount ?? 0)
      }
      if (sortBy === 'duration') {
        return getVideoDurationSeconds(b) - getVideoDurationSeconds(a)
      }
      return new Date(b.publishedAt) - new Date(a.publishedAt)
    })

    return sorted
  }, [
    videos,
    savedIds,
    watchedIds,
    showSavedOnly,
    searchQuery,
    selectedFormat,
    selectedLanguage,
    selectedChannel,
    selectedTimeframe,
    selectedSource,
    watchStatus,
    minViews,
    trendingOnly,
    selectedYear,
    selectedDuration,
    selectedTopics,
    topicMatchMode,
    sortBy,
  ])

  const showFeaturedHero =
    selectedFormat === 'All' &&
    !hasActiveFilters &&
    filteredVideos.length > 0

  const featuredVideo = useMemo(() => {
    if (!showFeaturedHero) return null
    return (
      (featuredVideoId && filteredVideos.find((v) => v.id === featuredVideoId)) ||
      filteredVideos.find(
        (v) => (v.format || v.category) === 'Full Interviews',
      ) ||
      filteredVideos[0]
    )
  }, [showFeaturedHero, featuredVideoId, filteredVideos])

  const featuredHotTopic = useMemo(
    () => detectHotTopicCoverage(featuredVideo, videos),
    [featuredVideo, videos],
  )

  const gridPool = useMemo(() => {
    if (!featuredVideo) return filteredVideos
    return filteredVideos.filter((v) => v.id !== featuredVideo.id)
  }, [filteredVideos, featuredVideo])

  const displayedVideos = useMemo(
    () => gridPool.slice(0, visibleCount),
    [gridPool, visibleCount],
  )

  const totalVisibleCount =
    displayedVideos.length + (featuredVideo ? 1 : 0)

  const relatedVideos = useMemo(() => {
    if (!activeVideo) return []
    const activeTopics = activeVideo.topics || []
    const activeCat = activeVideo.format || activeVideo.category

    return videos
      .filter((v) => v.id !== activeVideo.id)
      .map((v) => {
        const sharedTopics = (v.topics || []).filter((t) =>
          activeTopics.includes(t),
        ).length
        const sameCategory = (v.format || v.category) === activeCat ? 2 : 0
        const sameLang = v.language === activeVideo.language ? 1 : 0
        return {
          video: v,
          score: sharedTopics * 3 + sameCategory + sameLang,
        }
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score
        return new Date(b.video.publishedAt) - new Date(a.video.publishedAt)
      })
      .slice(0, 4)
      .map((entry) => entry.video)
  }, [activeVideo, videos])

  const activeFilterPills = useMemo(() => {
    const pills = []
    if (trendingOnly) {
      pills.push({
        key: 'trending',
        label: 'Trending (500K+)',
        onDismiss: () => setTrendingOnly(false),
      })
    }
    if (showSavedOnly) {
      pills.push({
        key: 'saved',
        label: 'Saved Videos',
        onDismiss: () => setShowSavedOnly(false),
      })
    }
    if (searchQuery.trim() !== '') {
      pills.push({
        key: 'search',
        label: `Search: "${searchQuery.trim()}"`,
        onDismiss: () => setSearchQuery(''),
      })
    }
    if (selectedFormat !== 'All') {
      pills.push({
        key: 'format',
        label: selectedFormat,
        onDismiss: () => setSelectedFormat('All'),
      })
    }
    if (selectedChannel !== 'All') {
      pills.push({
        key: 'channel',
        label: selectedChannel,
        onDismiss: () => setSelectedChannel('All'),
      })
    }
    if (selectedLanguage !== 'All') {
      pills.push({
        key: 'language',
        label: selectedLanguage,
        onDismiss: () => setSelectedLanguage('All'),
      })
    }
    if (selectedYear !== 'All Years') {
      pills.push({
        key: 'year',
        label: `Year: ${selectedYear}`,
        onDismiss: () => setSelectedYear('All Years'),
      })
    }
    if (selectedDuration !== 'all') {
      const durLabel =
        DURATION_OPTIONS.find((opt) => opt.value === selectedDuration)?.label ||
        selectedDuration
      pills.push({
        key: 'duration',
        label: durLabel,
        onDismiss: () => setSelectedDuration('all'),
      })
    }
    if (selectedTimeframe !== 'all') {
      const tfLabel =
        TIMEFRAME_OPTIONS.find((opt) => opt.value === selectedTimeframe)?.label ||
        selectedTimeframe
      pills.push({
        key: 'timeframe',
        label: tfLabel,
        onDismiss: () => setSelectedTimeframe('all'),
      })
    }
    if (selectedSource !== 'all') {
      const srcLabel =
        SOURCE_FILTER_OPTIONS.find((opt) => opt.value === selectedSource)?.label ||
        selectedSource
      pills.push({
        key: 'source',
        label: srcLabel,
        onDismiss: () => setSelectedSource('all'),
      })
    }
    if (minViews !== '0') {
      const mvLabel =
        MIN_VIEWS_OPTIONS.find((opt) => opt.value === minViews)?.label || minViews
      pills.push({
        key: 'minViews',
        label: `Views: ${mvLabel}`,
        onDismiss: () => setMinViews('0'),
      })
    }
    if (watchStatus !== 'all') {
      const wsLabel =
        WATCH_STATUS_OPTIONS.find((opt) => opt.value === watchStatus)?.label ||
        watchStatus
      pills.push({
        key: 'watchStatus',
        label: `Status: ${wsLabel}`,
        onDismiss: () => setWatchStatus('all'),
      })
    }
    for (const topic of selectedTopics) {
      pills.push({
        key: `topic-${topic}`,
        label: topic,
        onDismiss: () => handleToggleTopic(topic),
      })
    }
    return pills
  }, [
    trendingOnly,
    showSavedOnly,
    searchQuery,
    selectedFormat,
    selectedChannel,
    selectedLanguage,
    selectedYear,
    selectedDuration,
    selectedTimeframe,
    selectedSource,
    minViews,
    watchStatus,
    selectedTopics,
  ])

  const isActiveSearch = searchQuery.trim().length >= 2
  const hasMoreSaved = visibleCount < gridPool.length
  const showLoadMore = showSavedOnly ? hasMoreSaved : gridPool.length > 0

  const handleLoadMore = async () => {
    setVisibleCount((prev) => prev + PAGE_SIZE)

    if (showSavedOnly || isLoadingMore) return

    const nextPage = (isActiveSearch ? searchPage : page) + 1
    if (isActiveSearch) {
      setSearchPage(nextPage)
    } else {
      setPage(nextPage)
    }

    setIsLoadingMore(true)
    try {
      const res = await fetchVideos(
        isActiveSearch ? searchQuery.trim() : '',
        nextPage,
      )
      if (res.videos.length > 0) {
        setVideos((prev) => mergeUniqueVideos(prev, res.videos))
        processNewNotifications(res.videos)
      }
    } catch {
      // Existing videos remain accessible
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-[#0F1115] text-[#000000] dark:text-slate-100 transition-colors duration-200">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showSavedOnly={showSavedOnly}
        onToggleSaved={() => {
          setVisibleCount(PAGE_SIZE)
          setShowSavedOnly((prev) => !prev)
        }}
        savedCount={savedIds.length}
        onResetHome={handleClearAllFilters}
        searchInputRef={searchInputRef}
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        notifications={notifications}
        onSelectNotification={handleSelectNotification}
        onMarkAllRead={handleMarkAllRead}
        browserAlertsEnabled={browserAlertsEnabled}
        onToggleBrowserAlerts={handleToggleBrowserAlerts}
      />

      <FilterBar
        selectedFormat={selectedFormat}
        onSelectFormat={handleSelectFormat}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={handleSelectLanguage}
        selectedYear={selectedYear}
        onSelectYear={handleSelectYear}
        selectedTopics={selectedTopics}
        onToggleTopic={handleToggleTopic}
        topicMatchMode={topicMatchMode}
        onChangeTopicMatchMode={setTopicMatchMode}
        selectedDuration={selectedDuration}
        onSelectDuration={handleSelectDuration}
        selectedChannel={selectedChannel}
        onSelectChannel={handleSelectChannel}
        channelOptions={channelOptions}
        selectedTimeframe={selectedTimeframe}
        onSelectTimeframe={handleSelectTimeframe}
        selectedSource={selectedSource}
        onSelectSource={handleSelectSource}
        watchStatus={watchStatus}
        onSelectWatchStatus={handleSelectWatchStatus}
        minViews={minViews}
        onSelectMinViews={handleSelectMinViews}
        trendingOnly={trendingOnly}
        onToggleTrendingOnly={handleToggleTrendingOnly}
        showSavedOnly={showSavedOnly}
        onToggleSavedOnly={() => {
          setVisibleCount(PAGE_SIZE)
          setShowSavedOnly((prev) => !prev)
        }}
        savedCount={savedIds.length}
        sortBy={sortBy}
        onSortChange={setSortBy}
        hasActiveFilters={hasActiveFilters}
        onClearAllFilters={handleClearAllFilters}
        totalCount={filteredVideos.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Active Filter Chips (only shown when filters are active) */}
        {activeFilterPills.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {activeFilterPills.map((pill) => (
              <span
                key={pill.key}
                className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full text-xs font-medium bg-[#0077b6]/10 text-[#03045e] border border-[#0077b6]/25 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/40 transition-colors duration-200"
              >
                <span>{pill.label}</span>
                <button
                  type="button"
                  onClick={pill.onDismiss}
                  aria-label={`Remove ${pill.label} filter`}
                  className="p-0.5 rounded-full hover:bg-[#0077b6]/15 dark:hover:bg-[#0077b6]/30 transition-colors cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <button
              type="button"
              onClick={handleClearAllFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] dark:text-slate-400 hover:text-[#03045e] dark:hover:text-[#7dd3fc] underline underline-offset-2 ml-1 transition-colors duration-200 cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Featured Conversation Hero */}
        {featuredVideo && (
          <FeaturedHero
            video={featuredVideo}
            isSaved={savedIds.includes(featuredVideo.id)}
            isWatched={watchedIds.includes(featuredVideo.id)}
            hotTopic={featuredHotTopic}
            onToggleSave={handleToggleSave}
            onWatch={handleOpenVideo}
            onFilterByHotTopic={(keyword) => {
              setVisibleCount(PAGE_SIZE)
              setSearchQuery(keyword)
            }}
          />
        )}

        {/* Video Grid / Empty State */}
        {totalVisibleCount === 0 ? (
          isSearchingRemote ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, idx) => (
                <VideoCardSkeleton key={idx} />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 rounded-2xl p-10 sm:p-14 text-center max-w-lg mx-auto my-8 shadow-xs transition-colors duration-200">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#F8F9FA] dark:bg-[#0F1115] border border-[#E2E8F0] dark:border-slate-800 text-[#64748B] dark:text-slate-400 mb-4">
                {showSavedOnly && savedIds.length === 0 ? (
                  <Bookmark className="w-5 h-5" />
                ) : (
                  <Film className="w-5 h-5" />
                )}
              </div>
              <h2 className="font-display text-lg font-semibold text-[#000000] dark:text-slate-100">
                {showSavedOnly && savedIds.length === 0
                  ? 'No saved videos yet'
                  : 'No matching videos found'}
              </h2>
              <p className="text-sm text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
                {showSavedOnly && savedIds.length === 0
                  ? 'Click the bookmark icon on any video card to save interviews and speeches for quick viewing later.'
                  : 'Try adjusting your search keywords, category tab, or filters in the side panel.'}
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearAllFilters}
                  className="mt-5 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#03045e] text-white dark:bg-[#0077b6] text-sm font-medium hover:bg-[#03045e]/90 dark:hover:bg-[#0077b6]/90 transition-colors duration-200 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>
                    {showSavedOnly && savedIds.length === 0
                      ? 'Browse All Videos'
                      : 'Clear All Filters'}
                  </span>
                </button>
              )}
            </div>
          )
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  isSaved={savedIds.includes(video.id)}
                  isWatched={watchedIds.includes(video.id)}
                  onToggleSave={handleToggleSave}
                  onSelect={handleOpenVideo}
                />
              ))}
            </div>

            {/* Load More Pagination */}
            <div className="mt-10 flex flex-col items-center gap-3">
              {showLoadMore && (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-sm font-semibold text-[#000000] dark:text-slate-100 shadow-[0_1px_3px_rgba(3,4,94,0.04)] hover:border-[#0077b6] dark:hover:border-[#0077b6] hover:text-[#03045e] dark:hover:text-[#7dd3fc] hover:shadow-[0_4px_12px_rgba(0,119,182,0.12)] disabled:opacity-60 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#0077b6] dark:text-[#7dd3fc]" />
                      <span>Loading More Videos...</span>
                    </>
                  ) : (
                    <>
                      <span>Load More Videos</span>
                      <ChevronDown className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </>
        )}
      </main>

      {/* Floating Back to Top Button (after 600px scroll) */}
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label="Back to top"
        className={`fixed bottom-6 right-6 z-30 inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white/95 dark:bg-[#171A21]/95 backdrop-blur-md border border-[#E2E8F0] dark:border-slate-700 text-xs font-semibold text-[#000000] dark:text-slate-100 shadow-md hover:border-[#0077b6] dark:hover:border-[#0077b6] hover:text-[#03045e] dark:hover:text-[#7dd3fc] transition-all duration-200 cursor-pointer ${
          showBackToTop
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <ArrowUp className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Top</span>
      </button>

      <footer className="border-t border-[#E2E8F0] dark:border-slate-800/80 bg-white dark:bg-[#12151B] py-6 mt-auto transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#64748B] dark:text-slate-400">
          <p>
            <span className="font-semibold text-[#000000] dark:text-slate-200">
              PKSpeaks
            </span>{' '}
            — Independent Public Video Archive &amp; Media Aggregator
          </p>
          <p>
            Key-free multi-instance video search &amp; curated archive with session caching
          </p>
        </div>
      </footer>

      <VideoModal
        video={activeVideo}
        isSaved={activeVideo ? savedIds.includes(activeVideo.id) : false}
        onToggleSave={handleToggleSave}
        onClose={() => setActiveVideo(null)}
        onSelectTopic={handleSelectSingleTopic}
        relatedVideos={relatedVideos}
        onSelectVideo={handleOpenVideo}
      />
    </div>
  )
}

export default App
