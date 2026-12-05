import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

export function CustomSelect({
  id,
  label,
  icon: Icon,
  value,
  onChange,
  options = [],
  placement = 'bottom',
}) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef(null)

  const selectedOption =
    options.find((opt) => opt.value === value) || options[0] || { value: '', label: '' }

  useEffect(() => {
    if (!isOpen) return undefined

    const handlePointerDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        e.stopImmediatePropagation?.()
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('keydown', handleKeyDown, true)

    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('keydown', handleKeyDown, true)
    }
  }, [isOpen])

  const handleSelect = (optValue) => {
    onChange(optValue)
    setIsOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label
          id={`${id}-label`}
          htmlFor={id}
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400 mb-2 cursor-pointer select-none"
        >
          {Icon && <Icon className="w-3.5 h-3.5 text-[#0077b6] dark:text-[#7dd3fc]" />}
          <span>{label}</span>
        </label>
      )}

      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-labelledby={label ? `${id}-label ${id}` : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`w-full h-10 px-3 rounded-lg bg-[#F8F9FA] dark:bg-[#0F1115] border text-sm font-medium text-[#000000] dark:text-slate-200 flex items-center justify-between gap-2 transition-colors duration-200 cursor-pointer ${
          isOpen
            ? 'border-[#0077b6] ring-2 ring-[#0077b6]/15 dark:border-[#0077b6] dark:ring-[#0077b6]/25'
            : 'border-[#E2E8F0] dark:border-slate-800 hover:border-[#0077b6]/50 dark:hover:border-slate-700'
        }`}
      >
        <span className="truncate text-left">{selectedOption.label}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-[#64748B] dark:text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-[#0077b6] dark:text-[#7dd3fc]' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          aria-labelledby={label ? `${id}-label` : undefined}
          className={`absolute left-0 right-0 z-50 max-h-56 overflow-y-auto rounded-xl bg-white dark:bg-[#171A21] border border-[#E2E8F0] dark:border-slate-700 shadow-xl py-1.5 ${
            placement === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {options.map((opt) => {
            const isSelected = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                className={`w-full px-3 py-2 text-left text-sm flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0077b6]/10 text-[#03045e] dark:bg-[#0077b6]/25 dark:text-[#7dd3fc] font-semibold'
                    : 'text-[#000000] dark:text-slate-200 hover:bg-[#F8F9FA] dark:hover:bg-[#1F2430]'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  {opt.meta !== undefined && (
                    <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400 tabular-nums">
                      {opt.meta}
                    </span>
                  )}
                  {isSelected && (
                    <Check className="w-3.5 h-3.5 text-[#386641] dark:text-[#86efac]" />
                  )}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
