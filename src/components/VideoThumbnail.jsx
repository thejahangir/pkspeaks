import { useEffect, useMemo, useState } from 'react'

export const FALLBACK_THUMBNAIL_SVG = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" width="640" height="360">
    <defs>
      <linearGradient id="pk-fallback-bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#0F172A" />
        <stop offset="100%" stop-color="#1E3A8A" />
      </linearGradient>
    </defs>
    <rect width="640" height="360" fill="url(#pk-fallback-bg)" />
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-size="18" font-weight="600" fill="#cbd5e1">PKSpeaks Archive</text>
  </svg>`,
)}`

function isValidCandidateUrl(url) {
  if (typeof url !== 'string') return false
  const trimmed = url.trim()
  if (!trimmed) return false
  if (trimmed.startsWith('data:')) return true
  if (/^https?:\/\/(i\.)?ytimg\.com\/?$/i.test(trimmed)) return false
  return /^https?:\/\//i.test(trimmed)
}

export function buildThumbnailCandidates(primaryUrl, youtubeId, fallbackUrl = FALLBACK_THUMBNAIL_SVG) {
  const candidates = []
  const add = (url) => {
    if (url && !candidates.includes(url)) {
      candidates.push(url)
    }
  }

  if (isValidCandidateUrl(primaryUrl)) {
    add(primaryUrl.trim())
  }

  if (youtubeId) {
    add(`https://i.ytimg.com/vi/${youtubeId}/maxresdefault.jpg`)
    add(`https://i.ytimg.com/vi/${youtubeId}/sddefault.jpg`)
    add(`https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`)
    add(`https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`)
  }

  add(fallbackUrl)
  return candidates
}

/**
 * Resilient video thumbnail <img> that walks a fallback chain on load errors
 * and skips YouTube's tiny 120x90 grey placeholder thumbnails.
 */
export function VideoThumbnail({
  src,
  youtubeId = null,
  alt = '',
  className = '',
  loading,
  fallbackSrc = FALLBACK_THUMBNAIL_SVG,
}) {
  const candidates = useMemo(
    () => buildThumbnailCandidates(src, youtubeId, fallbackSrc),
    [src, youtubeId, fallbackSrc],
  )
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setIndex(0)
  }, [candidates])

  const currentSrc = candidates[index] || fallbackSrc

  const advanceFallback = () => {
    setIndex((prev) => (prev + 1 < candidates.length ? prev + 1 : prev))
  }

  const handleLoad = (e) => {
    const img = e.currentTarget
    // YouTube returns a 120x90 grey placeholder when a high-res quality doesn't exist
    if (
      currentSrc.includes('ytimg.com/') &&
      img.naturalWidth > 0 &&
      img.naturalWidth <= 120 &&
      img.naturalHeight <= 90 &&
      index + 1 < candidates.length
    ) {
      advanceFallback()
    }
  }

  return (
    <img
      src={currentSrc}
      alt={alt}
      loading={loading}
      onError={advanceFallback}
      onLoad={handleLoad}
      className={className}
    />
  )
}
