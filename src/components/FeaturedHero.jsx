import { Bookmark, Check, Flame, Play } from 'lucide-react'
import { formatPublishDate, formatViews } from '../services/youtubeService.js'
import { VideoThumbnail } from './VideoThumbnail.jsx'
import { ViewMilestoneBadge } from './ViewMilestoneBadge.jsx'

export function FeaturedHero({
  video,
  isSaved,
  isWatched,
  hotTopic = null,
  onToggleSave,
  onWatch,
  onFilterByHotTopic,
}) {
  if (!video) return null

  return (
    <section
      aria-label="Featured Conversation"
      className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-50/90 via-white to-amber-50/30 dark:from-[#171A21] dark:via-[#171A21] dark:to-amber-950/15 border border-slate-200/90 dark:border-slate-800 ring-1 ring-inset ring-white/60 dark:ring-white/5 shadow-sm hover:border-[#0077b6]/35 dark:hover:border-slate-700 transition-all duration-200"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch">
        {/* Large 16:9 Thumbnail */}
        <div
          onClick={() => onWatch(video)}
          className="lg:col-span-7 relative aspect-video lg:aspect-auto lg:min-h-[310px] rounded-xl bg-[#0F172A] overflow-hidden group cursor-pointer shadow-xs border border-slate-200/60 dark:border-slate-800/80"
        >
          <VideoThumbnail
            src={video.thumbnailUrl}
            youtubeId={video.youtubeId}
            alt={video.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/45 via-transparent to-transparent group-hover:bg-[#0F172A]/25 transition-colors flex items-center justify-center">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white/95 dark:bg-[#171A21]/95 text-[#03045e] dark:text-[#7dd3fc] shadow-lg scale-95 opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200 border border-transparent dark:border-slate-700">
              <Play className="w-6 h-6 fill-current ml-0.5" />
            </span>
          </div>

          {isWatched && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F8F9FA]/95 dark:bg-[#171A21]/92 backdrop-blur-xs border border-[#386641]/30 dark:border-[#386641]/50 text-[11px] font-medium text-[#386641] dark:text-[#86efac]">
              <Check className="w-3 h-3" />
              <span>Watched</span>
            </span>
          )}

          {video.durationFormatted && (
            <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-[#0F172A]/85 text-white text-xs font-semibold tabular-nums">
              {video.durationFormatted}
            </span>
          )}
        </div>

        {/* Editorial Lead Story Column */}
        <div className="lg:col-span-5 lg:pl-1 flex flex-col justify-between">
          <div>
            {/* Eyebrow + Automatic Hot Topic Multi-Outlet Tag */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#386641] dark:text-[#86efac]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#386641] dark:bg-[#4ade80]" />
                Featured Conversation
              </span>

              {hotTopic && hotTopic.outletCount >= 2 && (
                <button
                  type="button"
                  onClick={() => onFilterByHotTopic?.(hotTopic.keyword)}
                  title={`Filter feed to compare coverage on "${hotTopic.keyword}" across ${hotTopic.outletCount} outlets`}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[11px] font-semibold bg-amber-50 text-amber-800 border-amber-200/80 hover:bg-amber-100/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30 dark:hover:bg-amber-500/25 transition-colors duration-200 cursor-pointer"
                >
                  <Flame className="w-3 h-3 shrink-0" />
                  <span>Hot Topic • Covered by {hotTopic.outletCount} Outlets</span>
                </button>
              )}
            </div>

            {/* Category, Language & View Milestone Pills */}
            <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
              <span className="px-2 py-0.5 rounded-md bg-[#0077b6]/10 text-[#0077b6] border border-[#0077b6]/25 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/40 text-[11px] font-semibold">
                {video.format || video.category}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-[#0F1115] border border-[#E2E8F0] dark:border-slate-800 text-[#64748B] dark:text-slate-400 text-[11px] font-medium">
                {video.language}
              </span>
              <ViewMilestoneBadge views={video.views ?? video.viewCount} />
            </div>

            {/* Magazine Lead Headline */}
            <h2
              onClick={() => onWatch(video)}
              className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-[#000000] dark:text-slate-100 leading-[1.22] hover:text-[#0077b6] dark:hover:text-[#7dd3fc] transition-colors duration-200 cursor-pointer"
            >
              {video.title}
            </h2>

            {/* Editorial Deck / Excerpt */}
            <p className="mt-3 text-sm sm:text-[15px] text-[#475569] dark:text-slate-400 leading-relaxed line-clamp-3">
              {video.description}
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#64748B] dark:text-slate-400">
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
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onWatch(video)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#03045e] hover:bg-[#03045e]/90 text-white dark:bg-[#0077b6] dark:hover:bg-[#0077b6]/90 text-sm font-semibold shadow-xs transition-colors duration-200 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Watch Interview</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleSave(video.id)}
                aria-pressed={isSaved}
                aria-label={isSaved ? 'Remove from saved videos' : 'Save video'}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-colors duration-200 cursor-pointer ${
                  isSaved
                    ? 'bg-[#386641]/10 text-[#386641] border-[#386641]/35 dark:bg-[#386641]/25 dark:text-[#86efac] dark:border-[#386641]/45'
                    : 'bg-white/90 dark:bg-[#0F1115] text-[#000000] dark:text-slate-300 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
