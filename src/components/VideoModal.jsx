import { useEffect, useRef, useState } from 'react'
import { Bookmark, Check, ExternalLink, Play, Share2, X } from 'lucide-react'
import { formatPublishDate, formatViews } from '../services/youtubeService.js'
import { VideoThumbnail } from './VideoThumbnail.jsx'
import { ViewMilestoneBadge } from './ViewMilestoneBadge.jsx'

export function VideoModal({
  video,
  isSaved,
  onToggleSave,
  onClose,
  onSelectTopic,
  relatedVideos = [],
  onSelectVideo,
}) {
  const [showToast, setShowToast] = useState(false)
  const bodyScrollRef = useRef(null)
  const toastTimerRef = useRef(null)

  useEffect(() => {
    if (!video) return undefined
    setShowToast(false)
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    }
  }, [video, onClose])

  if (!video) return null

  const shareUrl = video.youtubeId
    ? `https://www.youtube.com/watch?v=${video.youtubeId}`
    : `${window.location.origin}/?v=${encodeURIComponent(video.id)}`

  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${video.title} ${video.channelName || video.channelTitle}`,
  )}`

  const handleShareCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      const input = document.createElement('input')
      input.value = shareUrl
      document.body.appendChild(input)
      input.select()
      document.execCommand('copy')
      document.body.removeChild(input)
    }

    setShowToast(true)
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
    toastTimerRef.current = setTimeout(() => setShowToast(false), 2400)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020617]/85 dark:bg-black/90 backdrop-blur-xs p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white dark:bg-[#171A21] rounded-2xl border border-[#E2E8F0] dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh] transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle Toast Notification */}
        {showToast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute bottom-5 right-5 z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#386641] dark:bg-[#0F1115] text-white text-xs font-medium shadow-lg border border-white/10 dark:border-[#386641]/60"
          >
            <Check className="w-3.5 h-3.5 text-white dark:text-[#86efac]" />
            <span>Link copied!</span>
          </div>
        )}

        {/* Modal Top Toolbar */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F8F9FA] dark:bg-[#12151B] transition-colors duration-200">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
            <span className="shrink-0 px-2.5 py-0.5 rounded-md bg-[#0077b6]/10 text-[#0077b6] border border-[#0077b6]/25 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/40 text-xs font-semibold">
              {video.format || video.category}
            </span>
            <span className="shrink-0 px-2 py-0.5 rounded-md bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-[#64748B] dark:text-slate-400 text-xs font-medium">
              {video.language}
            </span>
            <ViewMilestoneBadge views={video.views ?? video.viewCount} />
            <span className="text-xs font-medium text-[#64748B] dark:text-slate-400 truncate hidden sm:inline">
              • {video.channelName || video.channelTitle}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShareCopy}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-[#000000] dark:text-slate-200 hover:border-[#0077b6]/45 dark:hover:border-slate-700 hover:bg-[#F8F9FA] dark:hover:bg-[#1C2029] transition-colors duration-200 cursor-pointer"
            >
              {showToast ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#386641] dark:text-[#86efac]" />
                  <span className="text-[#386641] dark:text-[#86efac]">Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-[#0077b6] dark:text-[#7dd3fc]" />
                  <span>Share</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(video.id)}
              aria-pressed={isSaved}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                isSaved
                  ? 'bg-[#386641] text-white border-[#386641] dark:bg-[#386641]/30 dark:text-[#86efac] dark:border-[#386641]/55'
                  : 'bg-white dark:bg-[#171A21] text-[#000000] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-800 hover:border-[#386641]/45 dark:hover:border-slate-700'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close video player"
              className="p-1.5 rounded-lg text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-100 hover:bg-[#E2E8F0]/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Modal Body */}
        <div ref={bodyScrollRef} className="overflow-y-auto">
          {/* 16:9 Theater Player */}
          <div className="aspect-video w-full bg-[#0F172A] relative">
            {video.youtubeId ? (
              <iframe
                key={video.youtubeId}
                src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
                title={video.title}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
                <VideoThumbnail
                  src={video.thumbnailUrl}
                  youtubeId={video.youtubeId}
                  alt={video.title}
                  className="absolute inset-0 w-full h-full object-cover opacity-55"
                />
                <div className="relative z-10 max-w-md mx-4 text-center bg-[#0F172A]/85 backdrop-blur-md border border-white/15 rounded-2xl p-6 text-white shadow-xl">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#03045e] dark:bg-[#0077b6] text-white mb-3 shadow-md">
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-blue-200 mb-1">
                    Curated Archive Entry
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed mb-4">
                    This archival record can be opened directly on YouTube.
                  </p>
                  <a
                    href={youtubeSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white text-[#000000] text-xs font-semibold hover:bg-slate-100 transition-colors"
                  >
                    <span>Watch on YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Editorial Details */}
          <div className="p-5 sm:p-6 space-y-4">
            <div>
              <h2
                id="video-modal-title"
                className="font-display text-lg sm:text-xl font-bold text-[#000000] dark:text-slate-100 leading-snug"
              >
                {video.title}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs sm:text-sm text-[#64748B] dark:text-slate-400">
                <span className="font-semibold text-[#0077b6] dark:text-[#7dd3fc]">
                  {video.channelName || video.channelTitle}
                </span>
                {video.publishedAt && (
                  <>
                    <span>•</span>
                    <span className="tabular-nums">
                      {formatPublishDate(video.publishedAt)}
                    </span>
                  </>
                )}
                {video.views > 0 && (
                  <>
                    <span>•</span>
                    <span className="tabular-nums">{formatViews(video.views)}</span>
                  </>
                )}
                {video.durationFormatted && (
                  <>
                    <span>•</span>
                    <span className="tabular-nums">{video.durationFormatted}</span>
                  </>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] dark:border-slate-800">
              <p className="text-sm text-[#000000]/85 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                {video.description}
              </p>
            </div>

            {video.topics && video.topics.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-2">
                {video.topics.map((topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      onSelectTopic(topic)
                      onClose()
                    }}
                    className="px-3 py-1 rounded-full text-xs font-medium bg-[#0077b6]/10 text-[#0077b6] border border-[#0077b6]/25 hover:bg-[#0077b6]/18 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/40 dark:hover:bg-[#0077b6]/30 transition-colors duration-200 cursor-pointer"
                  >
                    #{topic}
                  </button>
                ))}
              </div>
            )}

            {/* Related Videos Strip */}
            {relatedVideos.length > 0 && (
              <div className="pt-5 border-t border-[#E2E8F0] dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Related Videos
                  </h3>
                  <span className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Continue watching
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {relatedVideos.map((rel) => (
                    <button
                      key={rel.id}
                      type="button"
                      onClick={() => onSelectVideo?.(rel)}
                      className="group text-left bg-[#F8F9FA] dark:bg-[#12151B] hover:bg-white dark:hover:bg-[#1B1F28] border border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700 rounded-xl overflow-hidden transition-colors duration-200 cursor-pointer flex sm:flex-col"
                    >
                      <div className="relative w-28 sm:w-full aspect-video shrink-0 bg-[#0F172A] overflow-hidden">
                        <VideoThumbnail
                          src={rel.thumbnailUrl}
                          youtubeId={rel.youtubeId}
                          alt={rel.title}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        {rel.durationFormatted && (
                          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-[#0F172A]/85 text-white text-[10px] font-semibold tabular-nums">
                            {rel.durationFormatted}
                          </span>
                        )}
                      </div>
                      <div className="p-2.5 flex flex-col justify-between min-w-0">
                        <p className="text-xs font-semibold text-[#000000] dark:text-slate-100 group-hover:text-[#03045e] dark:group-hover:text-[#7dd3fc] line-clamp-2 leading-snug transition-colors duration-200">
                          {rel.title}
                        </p>
                        <span className="text-[11px] text-[#0077b6] dark:text-[#7dd3fc] truncate mt-1">
                          {rel.channelName || rel.channelTitle}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
