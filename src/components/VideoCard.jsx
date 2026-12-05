import { Bookmark, Check, Play } from 'lucide-react'
import { formatPublishDate, formatViews } from '../services/youtubeService.js'
import { VideoThumbnail } from './VideoThumbnail.jsx'
import { ViewMilestoneBadge } from './ViewMilestoneBadge.jsx'

export function VideoCard({
  video,
  isSaved,
  isWatched = false,
  onToggleSave,
  onSelect,
}) {
  return (
    <article
      className="group flex flex-col bg-white dark:bg-[#171A21] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden shadow-[0_1px_3px_rgba(3,4,94,0.04)] dark:shadow-[0_2px_10px_rgba(0,0,0,0.25)] hover:-translate-y-1 hover:shadow-md dark:hover:shadow-[0_10px_24px_rgba(0,0,0,0.45)] hover:border-[#0077b6]/40 dark:hover:border-slate-700 transition-all duration-200 cursor-pointer"
      onClick={() => onSelect(video)}
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full bg-[#0F172A] overflow-hidden">
        <VideoThumbnail
          src={video.thumbnailUrl}
          youtubeId={video.youtubeId}
          alt={video.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />

        {/* Centered Play Button Overlay on Hover */}
        <div className="absolute inset-0 bg-[#0F172A]/0 group-hover:bg-[#0F172A]/35 transition-colors duration-200 flex items-center justify-center">
          <span className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/95 dark:bg-[#171A21]/95 text-[#03045e] dark:text-[#7dd3fc] shadow-lg border border-transparent dark:border-slate-700">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </span>
        </div>

        {/* Format Badge (top-left) */}
        <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/95 dark:bg-[#171A21]/90 backdrop-blur-xs border border-[#E2E8F0] dark:border-slate-700 text-[11px] font-semibold text-[#000000] dark:text-slate-200">
          {video.format || video.category}
        </span>

        {/* Bookmark Button (top-right) */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleSave(video.id)
          }}
          aria-label={isSaved ? 'Remove from saved videos' : 'Save video'}
          aria-pressed={isSaved}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-lg border backdrop-blur-xs transition-colors duration-200 cursor-pointer ${
            isSaved
              ? 'bg-[#386641] text-white border-[#386641] dark:bg-[#386641]/90 dark:text-white dark:border-[#386641] shadow-xs'
              : 'bg-white/92 dark:bg-[#171A21]/90 text-[#64748B] dark:text-slate-300 border-[#E2E8F0] dark:border-slate-700 hover:text-[#386641] dark:hover:text-[#86efac] hover:bg-white dark:hover:bg-[#171A21]'
          }`}
        >
          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Subtle Watched Pill (bottom-left) */}
        {isWatched && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#F8F9FA]/95 dark:bg-[#171A21]/92 backdrop-blur-xs border border-[#386641]/30 dark:border-[#386641]/45 text-[10px] font-medium text-[#386641] dark:text-[#86efac]">
            <Check className="w-2.5 h-2.5" />
            <span>Watched</span>
          </span>
        )}

        {/* Duration Badge (bottom-right) */}
        {video.durationFormatted && (
          <span className="absolute bottom-2.5 right-2.5 px-2 py-0.5 rounded bg-[#0F172A]/85 text-white text-[11px] font-semibold tracking-wide tabular-nums">
            {video.durationFormatted}
          </span>
        )}
      </div>

      {/* Card Content */}
      <div className="flex flex-col flex-1 p-4">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <span className="text-xs font-semibold text-[#0077b6] dark:text-[#7dd3fc] truncate transition-colors duration-200">
            {video.channelName || video.channelTitle}
          </span>
        </div>

        <h3 className="font-display text-[15px] font-semibold text-[#000000] dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[#03045e] dark:group-hover:text-[#7dd3fc] transition-colors duration-200 mb-3">
          {video.title}
        </h3>

        {/* Metadata Pill Row (Category, Language & View Milestone Badge) */}
        <div className="flex flex-wrap items-center gap-1.5 mb-3">
          <span className="px-2 py-0.5 rounded-md bg-[#0077b6]/10 text-[#0077b6] border border-[#0077b6]/20 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/35 text-[11px] font-semibold">
            {video.format || video.category}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-[#F8F9FA] dark:bg-[#0F1115] text-[#64748B] dark:text-slate-400 border border-[#E2E8F0] dark:border-slate-800 text-[11px] font-medium transition-colors duration-200">
            {video.language}
          </span>
          <ViewMilestoneBadge views={video.views ?? video.viewCount} />
        </div>

        <div className="mt-auto pt-3 border-t border-[#F1F5F9] dark:border-slate-800/80 flex items-center justify-between text-xs text-[#64748B] dark:text-slate-400 transition-colors duration-200">
          <span className="tabular-nums">{formatPublishDate(video.publishedAt)}</span>
          <span className="font-medium tabular-nums">
            {video.views > 0 ? formatViews(video.views) : 'Live Feed'}
          </span>
        </div>
      </div>
    </article>
  )
}

export function VideoCardSkeleton() {
  return (
    <div className="flex flex-col bg-white dark:bg-[#171A21] rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden animate-pulse">
      <div className="aspect-video w-full bg-[#E2E8F0]/70 dark:bg-slate-800/70" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-28 bg-[#E2E8F0] dark:bg-slate-800 rounded" />
          <div className="h-4 w-12 bg-[#E2E8F0]/70 dark:bg-slate-800/70 rounded" />
        </div>
        <div className="space-y-1.5">
          <div className="h-4 w-full bg-[#E2E8F0] dark:bg-slate-800 rounded" />
          <div className="h-4 w-4/5 bg-[#E2E8F0] dark:bg-slate-800 rounded" />
        </div>
        <div className="pt-3 border-t border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between">
          <div className="h-3 w-20 bg-[#E2E8F0]/70 dark:bg-slate-800/70 rounded" />
          <div className="h-3 w-16 bg-[#E2E8F0]/70 dark:bg-slate-800/70 rounded" />
        </div>
      </div>
    </div>
  )
}
