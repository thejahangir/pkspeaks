import { Flame, TrendingUp } from 'lucide-react'

export function getViewMilestone(views = 0) {
  const count = Number(views) || 0
  if (count >= 1_000_000) {
    return {
      tier: 'viral',
      label: 'Viral • 1M+',
      Icon: Flame,
      className:
        'bg-amber-50 text-amber-800 border-amber-200/80 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    }
  }
  if (count >= 500_000) {
    return {
      tier: 'trending',
      label: 'Trending • 500K+',
      Icon: TrendingUp,
      className:
        'bg-blue-50 text-blue-800 border-blue-200/80 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
    }
  }
  return null
}

export function ViewMilestoneBadge({ views = 0, className = '' }) {
  const milestone = getViewMilestone(views)
  if (!milestone) return null

  const { label, Icon, className: tierClass } = milestone

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold shrink-0 ${tierClass} ${className}`}
    >
      <Icon className="w-3 h-3 shrink-0" />
      <span>{label}</span>
    </span>
  )
}
