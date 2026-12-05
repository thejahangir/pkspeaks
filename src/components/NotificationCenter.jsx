import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Bell, CheckCheck, Settings, X } from 'lucide-react'
import { formatRelativeTime } from '../services/notificationService.js'
import { VideoThumbnail } from './VideoThumbnail.jsx'

function getTagBadgeStyle(tag) {
  if (tag === 'Trending') {
    return 'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/35'
  }
  if (tag === 'Press Briefing') {
    return 'bg-[#386641]/12 text-[#386641] border-[#386641]/30 dark:bg-[#386641]/25 dark:text-[#86efac] dark:border-[#386641]/45'
  }
  return 'bg-[#0077b6]/12 text-[#0077b6] border-[#0077b6]/30 dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/45'
}

export function NotificationCenter({
  notifications = [],
  onSelectNotification,
  onMarkAllRead,
  browserAlertsEnabled,
  onToggleBrowserAlerts,
  buttonSizeClass = 'w-9 h-9',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [permissionState, setPermissionState] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? window.Notification.permission
      : 'unsupported',
  )

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
      }
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', handleKey)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKey)
    }
  }, [isOpen])

  const handleBrowserAlertsClick = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermissionState('unsupported')
      return
    }

    if (browserAlertsEnabled) {
      onToggleBrowserAlerts(false)
      return
    }

    if (window.Notification.permission === 'granted') {
      setPermissionState('granted')
      onToggleBrowserAlerts(true)
      return
    }

    if (window.Notification.permission === 'denied') {
      setPermissionState('denied')
      onToggleBrowserAlerts(false)
      return
    }

    try {
      const result = await window.Notification.requestPermission()
      setPermissionState(result)
      onToggleBrowserAlerts(result === 'granted')
    } catch {
      onToggleBrowserAlerts(false)
    }
  }

  const isBrowserActive =
    browserAlertsEnabled && permissionState === 'granted'

  const drawerContent = (
    <div
      aria-hidden={!isOpen}
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        isOpen
          ? 'opacity-100 pointer-events-auto'
          : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Backdrop */}
      <div
        onClick={() => setIsOpen(false)}
        className="absolute inset-0 bg-[#03045e]/25 dark:bg-black/65 backdrop-blur-[1px]"
      />

      {/* Right Slide-Over Notification Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Notification Center"
        className={`fixed inset-y-0 right-0 w-full max-w-sm bg-white dark:bg-[#171A21] border-l border-[#E2E8F0] dark:border-slate-800 shadow-2xl flex flex-col transition-transform duration-250 ease-out ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Panel Header */}
        <div className="px-5 py-4 border-b border-[#E2E8F0] dark:border-slate-800 bg-[#F8F9FA] dark:bg-[#12151B]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#03045e] dark:text-[#7dd3fc]" />
              <h2 className="font-display text-base font-bold text-[#000000] dark:text-slate-100">
                Notifications
              </h2>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#03045e]/10 text-[#03045e] dark:bg-amber-500/20 dark:text-amber-300 tabular-nums">
                  {unreadCount} new
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                aria-label="Notification settings"
                aria-expanded={showSettings}
                title="Notification settings"
                className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
                  showSettings
                    ? 'bg-[#03045e] text-white border-[#03045e] dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] dark:border-[#0077b6]/45'
                    : 'bg-white dark:bg-[#171A21] text-[#64748B] dark:text-slate-400 border-[#E2E8F0] dark:border-slate-700 hover:text-[#000000] dark:hover:text-slate-200'
                }`}
              >
                <Settings className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications panel"
                className="p-1.5 rounded-lg text-[#64748B] dark:text-slate-400 hover:text-[#000000] dark:hover:text-slate-100 hover:bg-[#E2E8F0]/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Collapsible Settings Strip with Browser Alerts Toggle */}
          {showSettings && (
            <div className="mt-3.5 pt-3.5 border-t border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#000000] dark:text-slate-100">
                  Enable Browser Alerts
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400 truncate">
                  {permissionState === 'unsupported'
                    ? 'Not supported in this browser'
                    : permissionState === 'denied'
                      ? 'Blocked in browser site settings'
                      : isBrowserActive
                        ? 'Desktop/mobile alerts enabled'
                        : 'Notify on new viral or official videos'}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isBrowserActive}
                aria-label="Enable Browser Alerts"
                disabled={
                  permissionState === 'unsupported' ||
                  permissionState === 'denied'
                }
                onClick={handleBrowserAlertsClick}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  isBrowserActive
                    ? 'bg-[#386641] dark:bg-[#386641]'
                    : 'bg-[#CBD5E1] dark:bg-slate-700'
                }`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                    isBrowserActive ? 'translate-x-4.5' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}
        </div>

        {/* Scrollable Notification Items List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]/75 dark:divide-slate-800/80">
          {notifications.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Bell className="w-7 h-7 mx-auto text-[#64748B] dark:text-slate-500 mb-3" />
              <p className="text-sm font-semibold text-[#000000] dark:text-slate-200">
                No notifications yet
              </p>
              <p className="text-xs text-[#64748B] dark:text-slate-400 mt-1.5 leading-relaxed">
                Trending interviews, podcasts, and press briefings will appear here.
              </p>
            </div>
          ) : (
            notifications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNotification(item)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-5 py-3.5 flex items-start gap-3.5 transition-colors duration-150 cursor-pointer ${
                  item.read
                    ? 'bg-white dark:bg-[#171A21] hover:bg-[#F8F9FA] dark:hover:bg-[#1C2029]'
                    : 'bg-[#0077b6]/[0.04] dark:bg-amber-500/[0.06] hover:bg-[#0077b6]/[0.08] dark:hover:bg-amber-500/[0.11]'
                }`}
              >
                {/* Compact Thumbnail */}
                <div className="relative w-22 aspect-video rounded-lg overflow-hidden shrink-0 bg-[#0F172A] border border-[#E2E8F0] dark:border-slate-800 mt-0.5">
                  <VideoThumbnail
                    src={item.thumbnailUrl}
                    youtubeId={item.youtubeId}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Alert Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border ${getTagBadgeStyle(
                        item.tag,
                      )}`}
                    >
                      {item.tag}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] text-[#64748B] dark:text-slate-400 tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                      {!item.read && (
                        <span
                          aria-label="Unread"
                          className="w-2 h-2 rounded-full bg-[#03045e] dark:bg-amber-400"
                        />
                      )}
                    </div>
                  </div>

                  <p
                    className={`text-xs leading-snug line-clamp-2 ${
                      item.read
                        ? 'font-medium text-[#000000]/80 dark:text-slate-300'
                        : 'font-semibold text-[#000000] dark:text-slate-100'
                    }`}
                  >
                    {item.title}
                  </p>

                  <p className="text-[11px] font-medium text-[#0077b6] dark:text-[#7dd3fc] truncate mt-1">
                    {item.channelName}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Panel Footer */}
        <div className="px-5 py-4 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#F8F9FA] dark:bg-[#12151B] flex items-center justify-between gap-3">
          {unreadCount > 0 ? (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold text-[#0077b6] dark:text-[#7dd3fc] hover:text-[#03045e] border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-[#171A21] transition-colors cursor-pointer"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span>Mark all as read</span>
            </button>
          ) : (
            <span className="text-xs text-[#64748B] dark:text-slate-400 tabular-nums">
              All caught up · {notifications.length} alerts
            </span>
          )}

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#03045e] text-white hover:bg-[#03045e]/90 dark:bg-[#0077b6] dark:hover:bg-[#0077b6]/90 transition-colors cursor-pointer"
          >
            Done
          </button>
        </div>
      </aside>
    </div>
  )

  return (
    <>
      {/* Bell Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        className={`relative inline-flex items-center justify-center ${buttonSizeClass} rounded-lg bg-white dark:bg-[#171A21] border transition-colors duration-200 cursor-pointer ${
          isOpen
            ? 'border-[#0077b6] text-[#03045e] dark:border-[#0077b6] dark:text-[#7dd3fc]'
            : 'border-[#E2E8F0] dark:border-slate-800 text-[#03045e] dark:text-slate-200 hover:border-[#0077b6]/50 dark:hover:border-slate-700'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[1.125rem] h-[1.125rem] px-1 rounded-full bg-[#03045e] text-white dark:bg-amber-500 dark:text-[#0F1115] text-[10px] font-bold flex items-center justify-center leading-none tabular-nums shadow-xs ring-2 ring-[#F8F9FA] dark:ring-[#0F1115]">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {typeof document !== 'undefined'
        ? createPortal(drawerContent, document.body)
        : null}
    </>
  )
}
