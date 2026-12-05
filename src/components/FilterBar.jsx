import { useEffect, useState } from 'react'
import {
  ArrowUpDown,
  Bookmark,
  Calendar,
  Clock,
  Eye,
  Film,
  Flame,
  Globe,
  History,
  RotateCcw,
  SlidersHorizontal,
  TrendingUp,
  Tv,
  X,
} from 'lucide-react'
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
  MIN_VIEWS_OPTIONS,
  SORT_OPTIONS,
  SOURCE_FILTER_OPTIONS,
  TIMEFRAME_OPTIONS,
  TOPIC_PILLS,
  WATCH_STATUS_OPTIONS,
  YEAR_OPTIONS,
} from '../services/youtubeService.js'
import { CustomSelect } from './CustomSelect.jsx'

export function FilterBar({
  selectedFormat,
  onSelectFormat,
  selectedLanguage,
  onSelectLanguage,
  selectedYear,
  onSelectYear,
  selectedTopics,
  onToggleTopic,
  topicMatchMode,
  onChangeTopicMatchMode,
  selectedDuration,
  onSelectDuration,
  selectedChannel,
  onSelectChannel,
  channelOptions = [],
  selectedTimeframe,
  onSelectTimeframe,
  selectedSource,
  onSelectSource,
  watchStatus,
  onSelectWatchStatus,
  minViews,
  onSelectMinViews,
  trendingOnly,
  onToggleTrendingOnly,
  showSavedOnly,
  onToggleSavedOnly,
  savedCount = 0,
  sortBy,
  onSortChange,
  hasActiveFilters,
  onClearAllFilters,
  totalCount,
}) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const drawerFilterCount =
    selectedTopics.length +
    (selectedLanguage !== 'All' ? 1 : 0) +
    (selectedYear !== 'All Years' ? 1 : 0) +
    (selectedDuration !== 'all' ? 1 : 0) +
    (selectedChannel !== 'All' ? 1 : 0) +
    (selectedTimeframe !== 'all' ? 1 : 0) +
    (selectedSource !== 'all' ? 1 : 0) +
    (watchStatus !== 'all' ? 1 : 0) +
    (minViews !== '0' ? 1 : 0) +
    (showSavedOnly ? 1 : 0) +
    (sortBy !== 'latest' ? 1 : 0)

  useEffect(() => {
    if (!isDrawerOpen) return undefined

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsDrawerOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isDrawerOpen])

  const channelSelectOptions = [
    { value: 'All', label: 'All Channels' },
    ...channelOptions,
  ]

  const languageSelectOptions = LANGUAGE_OPTIONS.map((lang) => ({
    value: lang,
    label: lang === 'All' ? 'All Languages' : lang,
  }))

  const yearSelectOptions = YEAR_OPTIONS.map((year) => ({
    value: year,
    label: year,
  }))

  return (
    <>
      <section
        aria-label="Category tabs and filters"
        className="bg-white dark:bg-[#12151B] border-b border-[#E2E8F0] dark:border-slate-800/80 transition-colors duration-200"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3 py-2.5">
            {/* Format Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar min-w-0">
              {FORMAT_OPTIONS.map((format) => {
                const isActive = selectedFormat === format
                return (
                  <button
                    key={format}
                    type="button"
                    onClick={() => onSelectFormat(format)}
                    className={`shrink-0 px-3.5 py-1.5 rounded-lg text-sm font-medium border transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#03045e] text-white border-[#03045e] dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/45 shadow-xs'
                        : 'border-transparent text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-100 hover:bg-[#F8F9FA] dark:hover:bg-[#171A21]'
                    }`}
                  >
                    {format}
                  </button>
                )
              })}
            </div>

            {/* Right-aligned Quick Trending Pill + Filter Drawer Trigger */}
            <div className="shrink-0 flex items-center gap-2">
              <button
                type="button"
                onClick={onToggleTrendingOnly}
                aria-pressed={trendingOnly}
                title="Show only videos with 500,000+ views"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors duration-200 cursor-pointer ${
                  trendingOnly
                    ? 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/40 shadow-xs'
                    : 'bg-[#F8F9FA] dark:bg-[#171A21] text-[#000000] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-500/40'
                }`}
              >
                <Flame
                  className={`w-3.5 h-3.5 ${
                    trendingOnly
                      ? 'text-amber-600 dark:text-amber-300 fill-current'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                />
                <span className="hidden md:inline">Trending (500K+)</span>
                <span className="md:hidden">500K+</span>
              </button>

              <button
                type="button"
                onClick={() => setIsDrawerOpen(true)}
                aria-label="Open filters panel"
                aria-expanded={isDrawerOpen}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors duration-200 cursor-pointer ${
                  drawerFilterCount > 0
                    ? 'bg-[#0077b6]/10 text-[#03045e] border-[#0077b6]/35 dark:bg-[#0077b6]/20 dark:text-[#7dd3fc] dark:border-[#0077b6]/45'
                    : 'bg-[#F8F9FA] dark:bg-[#171A21] text-[#000000] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/45 dark:hover:border-slate-700'
                }`}
              >
                <SlidersHorizontal className="w-4 h-4 text-[#0077b6] dark:text-[#7dd3fc]" />
                <span className="hidden sm:inline">Filters</span>
                {drawerFilterCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[11px] font-semibold bg-[#03045e] text-white dark:bg-[#0077b6] dark:text-white tabular-nums">
                    {drawerFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Slide-Over Filter Panel from Right */}
      <div
        aria-hidden={!isDrawerOpen}
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          isDrawerOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          onClick={() => setIsDrawerOpen(false)}
          className="absolute inset-0 bg-[#03045e]/25 dark:bg-black/65 backdrop-blur-[1px]"
        />

        {/* Right Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Filter and sort options"
          className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white dark:bg-[#171A21] border-l border-[#E2E8F0] dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-250 ease-out ${
            isDrawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F8F9FA] dark:bg-[#12151B]">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#03045e] dark:text-[#7dd3fc]" />
              <h2 className="font-display text-base font-bold text-[#000000] dark:text-slate-100">
                Filters &amp; Sort
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              aria-label="Close filters panel"
              className="p-1.5 rounded-lg text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-100 hover:bg-[#E2E8F0]/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 divide-y divide-[#E2E8F0]/75 dark:divide-slate-800/80">
            {/* Topics + Match Mode (Any / All) */}
            <div className="pb-4">
              <div className="flex items-center justify-between mb-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                  Topics
                </h3>
                <div
                  role="group"
                  aria-label="Topic matching mode"
                  className="inline-flex items-center rounded-md bg-[#F8F9FA] dark:bg-[#0F1115] border border-[#E2E8F0] dark:border-slate-800 p-0.5 text-[11px]"
                >
                  <button
                    type="button"
                    onClick={() => onChangeTopicMatchMode('all')}
                    aria-pressed={topicMatchMode === 'all'}
                    className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                      topicMatchMode === 'all'
                        ? 'bg-[#03045e] text-white dark:bg-[#0077b6] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-200'
                    }`}
                  >
                    Match All
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTopicMatchMode('any')}
                    aria-pressed={topicMatchMode === 'any'}
                    className={`px-2 py-0.5 rounded font-medium transition-colors cursor-pointer ${
                      topicMatchMode === 'any'
                        ? 'bg-[#03045e] text-white dark:bg-[#0077b6] dark:text-white'
                        : 'text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-200'
                    }`}
                  >
                    Match Any
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {TOPIC_PILLS.map((topic) => {
                  const isSelected = selectedTopics.includes(topic)
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => onToggleTopic(topic)}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0077b6]/12 text-[#03045e] border-[#0077b6]/45 dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/50 font-semibold'
                          : 'bg-[#F8F9FA] dark:bg-[#0F1115] text-[#64748B] dark:text-slate-400 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700 hover:text-[#000000] dark:hover:text-slate-200'
                      }`}
                    >
                      {topic}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Duration */}
            <div className="py-4">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
                <Clock className="w-3.5 h-3.5 text-[#0077b6] dark:text-[#7dd3fc]" />
                <span>Duration</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {DURATION_OPTIONS.map((option) => {
                  const isSelected = selectedDuration === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onSelectDuration(option.value)}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0077b6]/12 text-[#03045e] border-[#0077b6]/45 dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/50 font-semibold'
                          : 'bg-[#F8F9FA] dark:bg-[#0F1115] text-[#64748B] dark:text-slate-400 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700 hover:text-[#000000] dark:hover:text-slate-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Custom Media Outlet / Channel Dropdown */}
            <div className="py-4">
              <CustomSelect
                id="filter-channel"
                label="Media Outlet / Channel"
                icon={Tv}
                value={selectedChannel}
                onChange={onSelectChannel}
                options={channelSelectOptions}
              />
            </div>

            {/* Custom Language & Year Dropdowns */}
            <div className="py-4 grid grid-cols-2 gap-3">
              <CustomSelect
                id="filter-language"
                label="Language"
                icon={Globe}
                value={selectedLanguage}
                onChange={onSelectLanguage}
                options={languageSelectOptions}
              />

              <CustomSelect
                id="filter-year"
                label="Year"
                icon={Calendar}
                value={selectedYear}
                onChange={onSelectYear}
                options={yearSelectOptions}
              />
            </div>

            {/* Custom Recency & Source/Playback Dropdowns */}
            <div className="py-4 grid grid-cols-2 gap-3">
              <CustomSelect
                id="filter-timeframe"
                label="Recency"
                icon={History}
                value={selectedTimeframe}
                onChange={onSelectTimeframe}
                options={TIMEFRAME_OPTIONS}
              />

              <CustomSelect
                id="filter-source"
                label="Playback / Source"
                icon={Film}
                value={selectedSource}
                onChange={onSelectSource}
                options={SOURCE_FILTER_OPTIONS}
              />
            </div>

            {/* Popularity / Minimum Views */}
            <div className="py-4">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#0077b6] dark:text-[#7dd3fc]" />
                <span>Popularity (Views)</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {MIN_VIEWS_OPTIONS.map((option) => {
                  const isSelected = minViews === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onSelectMinViews(option.value)}
                      aria-pressed={isSelected}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0077b6]/12 text-[#03045e] border-[#0077b6]/45 dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/50 font-semibold'
                          : 'bg-[#F8F9FA] dark:bg-[#0F1115] text-[#64748B] dark:text-slate-400 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700 hover:text-[#000000] dark:hover:text-slate-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Watch Status */}
            <div className="py-4">
              <h3 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2.5">
                <Eye className="w-3.5 h-3.5 text-[#386641] dark:text-[#86efac]" />
                <span>Watch Status</span>
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {WATCH_STATUS_OPTIONS.map((option) => {
                  const isSelected = watchStatus === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => onSelectWatchStatus(option.value)}
                      aria-pressed={isSelected}
                      className={`py-1.5 rounded-lg text-xs font-medium border transition-colors duration-200 cursor-pointer ${
                        isSelected
                          ? 'bg-[#386641]/12 text-[#386641] border-[#386641]/40 dark:bg-[#386641]/25 dark:text-[#86efac] dark:border-[#386641]/50 font-semibold'
                          : 'bg-[#F8F9FA] dark:bg-[#0F1115] text-[#64748B] dark:text-slate-400 border-[#E2E8F0] dark:border-slate-800 hover:border-[#386641]/35 dark:hover:border-slate-700 hover:text-[#000000] dark:hover:text-slate-200'
                      }`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Bookmarked Only Toggle */}
            <div className="py-4">
              <button
                type="button"
                onClick={onToggleSavedOnly}
                aria-pressed={showSavedOnly}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm font-medium transition-colors duration-200 cursor-pointer ${
                  showSavedOnly
                    ? 'bg-[#386641]/10 text-[#386641] border-[#386641]/40 dark:bg-[#386641]/25 dark:text-[#86efac] dark:border-[#386641]/50'
                    : 'bg-[#F8F9FA] dark:bg-[#0F1115] text-[#000000] dark:text-slate-200 border-[#E2E8F0] dark:border-slate-800 hover:border-[#386641]/40 dark:hover:border-slate-700'
                }`}
              >
                <span className="inline-flex items-center gap-2 text-xs font-semibold">
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      showSavedOnly ? 'fill-current' : 'text-[#386641] dark:text-[#86efac]'
                    }`}
                  />
                  <span>Saved / Bookmarked Only</span>
                </span>
                <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-700">
                  {savedCount}
                </span>
              </button>
            </div>

            {/* Custom Sort By Dropdown (opens upward at bottom of drawer) */}
            <div className="pt-4">
              <CustomSelect
                id="filter-sort"
                label="Sort By"
                icon={ArrowUpDown}
                value={sortBy}
                onChange={onSortChange}
                options={SORT_OPTIONS}
                placement="top"
              />
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="px-5 py-4 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F8F9FA] dark:bg-[#12151B] flex items-center justify-between gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={onClearAllFilters}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#000000] dark:text-slate-300 hover:text-[#03045e] dark:hover:text-[#7dd3fc] border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#171A21] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All</span>
              </button>
            ) : (
              <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
                {totalCount} matching {totalCount === 1 ? 'video' : 'videos'}
              </span>
            )}

            <button
              type="button"
              onClick={() => setIsDrawerOpen(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#03045e] text-white hover:bg-[#03045e]/90 dark:bg-[#0077b6] dark:hover:bg-[#0077b6]/90 transition-colors cursor-pointer"
            >
              Show {totalCount} {totalCount === 1 ? 'Video' : 'Videos'}
            </button>
          </div>
        </aside>
      </div>
    </>
  )
}
