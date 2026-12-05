import { Bookmark, Moon, Search, Sun, X } from 'lucide-react'
import { NotificationCenter } from './NotificationCenter.jsx'
import pkSpeaksLogo from '../assets/img/PKSpeaks.png'

export function Navbar({
  searchQuery,
  onSearchChange,
  showSavedOnly,
  onToggleSaved,
  savedCount,
  onResetHome,
  searchInputRef,
  isDark,
  onToggleTheme,
  notifications,
  onSelectNotification,
  onMarkAllRead,
  browserAlertsEnabled,
  onToggleBrowserAlerts,
}) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-[#F8F9FA]/85 dark:bg-[#0F1115]/85 border-b border-[#E2E8F0] dark:border-slate-800/80 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 py-3.5 sm:h-16 sm:py-0">
          {/* Top row on mobile: Brand + Saved + Bell + Theme Toggle */}
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <button
              type="button"
              onClick={onResetHome}
              className="group flex flex-col items-start text-left focus:outline-none cursor-pointer"
              aria-label="PKSpeaks Home"
            >
              <span className="inline-flex items-center rounded-lg transition-colors duration-200 dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-xs">
                <img
                  src={pkSpeaksLogo}
                  alt="PKSpeaks"
                  className="h-7 sm:h-8 w-auto object-contain"
                />
              </span>

            </button>

            {/* Mobile Controls: Saved + Bell + Sun/Moon Toggle */}
            <div className="flex sm:hidden items-center gap-2">
              <button
                type="button"
                onClick={onToggleSaved}
                aria-pressed={showSavedOnly}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors duration-200 cursor-pointer ${showSavedOnly
                    ? 'bg-[#03045e] text-white border-[#03045e] dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/45 shadow-xs'
                    : 'bg-white dark:bg-[#171A21] text-[#000000] dark:text-slate-100 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700'
                  }`}
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${showSavedOnly
                      ? 'fill-current'
                      : 'text-[#386641] dark:text-[#86efac]'
                    }`}
                />
                <span>Saved</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full text-[11px] font-semibold tabular-nums ${showSavedOnly
                      ? 'bg-white/20 text-white dark:bg-[#0077b6]/30 dark:text-white'
                      : 'bg-[#03045e]/10 text-[#03045e] dark:bg-[#0077b6]/20 dark:text-[#7dd3fc]'
                    }`}
                >
                  {savedCount}
                </span>
              </button>

              <NotificationCenter
                notifications={notifications}
                onSelectNotification={onSelectNotification}
                onMarkAllRead={onMarkAllRead}
                browserAlertsEnabled={browserAlertsEnabled}
                onToggleBrowserAlerts={onToggleBrowserAlerts}
                buttonSizeClass="w-8 h-8"
              />

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-[#03045e] dark:text-[#7dd3fc] hover:border-[#0077b6]/50 dark:hover:border-slate-700 transition-colors duration-200 cursor-pointer"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Central Search Bar */}
          <div className="flex-1 max-w-xl mx-auto w-full">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B] dark:text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search interviews, speeches, channels, or topics..."
                aria-label="Search videos"
                className="w-full h-10 pl-10 pr-12 rounded-lg bg-white/90 dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-sm text-[#000000] dark:text-slate-100 placeholder:text-[#64748B] dark:placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#171A21] focus:border-[#0077b6] dark:focus:border-[#0077b6] focus:ring-2 focus:ring-[#0077b6]/15 dark:focus:ring-[#0077b6]/25 transition-colors duration-200"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-100 hover:bg-[#E2E8F0]/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <kbd className="pointer-events-none hidden sm:inline-flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-[11px] font-medium text-[#64748B] dark:text-slate-400 bg-[#F8F9FA] dark:bg-[#0F1115] border border-[#E2E8F0] dark:border-slate-700 rounded">
                  /
                </kbd>
              )}
            </div>
          </div>

          {/* Desktop Saved Counter + Notification Bell + Theme Toggle */}
          <div className="hidden sm:flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onToggleSaved}
              aria-pressed={showSavedOnly}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors duration-200 cursor-pointer ${showSavedOnly
                  ? 'bg-[#03045e] text-white border-[#03045e] dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/45 shadow-xs'
                  : 'bg-white dark:bg-[#171A21] text-[#000000] dark:text-slate-100 border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/40 dark:hover:border-slate-700 hover:bg-[#F8F9FA] dark:hover:bg-[#1C2029]'
                }`}
            >
              <Bookmark
                className={`w-4 h-4 ${showSavedOnly ? 'fill-current' : 'text-[#386641] dark:text-[#86efac]'
                  }`}
              />
              <span>Saved</span>
              <span
                className={`inline-flex items-center justify-center min-w-[1.375rem] h-5 px-1.5 rounded-full text-xs font-semibold tabular-nums ${showSavedOnly
                    ? 'bg-white/20 text-white dark:bg-[#0077b6]/30 dark:text-white'
                    : 'bg-[#03045e]/10 text-[#03045e] dark:bg-[#0077b6]/20 dark:text-[#7dd3fc]'
                  }`}
              >
                {savedCount}
              </span>
            </button>

            <NotificationCenter
              notifications={notifications}
              onSelectNotification={onSelectNotification}
              onMarkAllRead={onMarkAllRead}
              browserAlertsEnabled={browserAlertsEnabled}
              onToggleBrowserAlerts={onToggleBrowserAlerts}
              buttonSizeClass="w-9 h-9"
            />

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-800 text-[#03045e] dark:text-[#7dd3fc] hover:border-[#0077b6]/50 dark:hover:border-slate-700 transition-colors duration-200 cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
