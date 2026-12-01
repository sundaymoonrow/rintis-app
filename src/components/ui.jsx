import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, Info, Sparkles, X } from 'lucide-react'
import { formatNumber } from '../lib/data'

export function Logo({ compact = false, size = 'md' }) {
  const box = size === 'sm' ? 'h-9 w-9 rounded-xl' : 'h-11 w-11 rounded-[14px]'
  return (
    <div className="flex items-center gap-3">
      <div
        className={`relative grid ${box} shrink-0 place-items-center overflow-hidden border border-white/10 bg-gradient-to-br from-emerald/20 via-surface to-indigo/25 shadow-glow`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(16,185,129,.35),transparent_62%)]" />
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={size === 'sm' ? 'h-5 w-5' : 'h-6 w-6'}
          aria-hidden="true"
        >
          <path
            d="M5.5 18.5v-6.2c0-4.1 3.1-7.3 7.3-7.3h1.7"
            stroke="#34D399"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M12.7 5h4.8v4.8"
            stroke="#818CF8"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="5.5" cy="18.5" r="1.7" fill="#34D399" />
        </svg>
      </div>
      {!compact && (
        <div>
          <p className="font-display text-[21px] font-bold leading-none tracking-tight text-white">
            rintis<span className="text-emerald">.</span>
          </p>
          <p className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-ink-400">
            Tumbuh tiap hari
          </p>
        </div>
      )}
    </div>
  )
}

export function ProgressBar({
  value,
  tone = 'emerald',
  height = 'h-2',
  className = '',
  trackClassName = 'bg-white/[0.07]',
  shimmer = false,
}) {
  const toneMap = {
    emerald: 'bg-gradient-to-r from-emerald-dark via-emerald to-emerald-soft',
    gold: 'bg-gradient-to-r from-amber-600 via-gold to-gold-soft',
    coral: 'bg-gradient-to-r from-coral-dark via-coral to-coral-soft',
    indigo: 'bg-gradient-to-r from-indigo-dark via-indigo to-indigo-soft',
  }
  return (
    <div className={`relative overflow-hidden rounded-full ${trackClassName} ${height} ${className}`}>
      <div
        className={`relative h-full rounded-full transition-all duration-700 ease-out ${toneMap[tone] || toneMap.emerald}`}
        style={{ width: `${Math.max(0, Math.min(100, value || 0))}%` }}
      >
        {shimmer && (
          <span className="absolute inset-0 overflow-hidden rounded-full">
            <span className="absolute inset-y-0 -left-full w-1/2 animate-[shimmer_2.6s_infinite] bg-gradient-to-r from-transparent via-white/35 to-transparent" />
          </span>
        )}
      </div>
    </div>
  )
}

export function RingProgress({
  value = 0,
  size = 116,
  stroke = 8,
  tone = 'emerald',
  track = 'rgba(255,255,255,.07)',
  children,
}) {
  const colors = {
    emerald: '#10B981',
    gold: '#F59E0B',
    coral: '#F43F5E',
    indigo: '#6366F1',
  }
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const safeValue = Math.max(0, Math.min(100, value))
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={track}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={colors[tone] || colors.emerald}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (safeValue / 100) * circumference}
          style={{
            transition: 'stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)',
            filter: `drop-shadow(0 0 7px ${colors[tone] || colors.emerald}55)`,
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export function Modal({ open, onClose, children, maxWidth = 'max-w-lg', className = '' }) {
  const panelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape' && onClose) onClose()
    }
    window.addEventListener('keydown', onKey)
    const timer = window.setTimeout(() => {
      panelRef.current?.querySelector('button, input, [tabindex]')?.focus?.()
    }, 60)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
      window.clearTimeout(timer)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center overflow-y-auto bg-[#050810]/75 p-0 backdrop-blur-md sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && onClose) onClose()
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Dialog"
        className={`relative w-full ${maxWidth} animate-scale-in rounded-t-[28px] border border-white/10 bg-[#121A2C] p-5 shadow-[0_40px_100px_-20px_rgba(0,0,0,.9)] sm:rounded-[28px] sm:p-6 ${className}`}
      >
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-white/[0.07] bg-white/[0.04] text-ink-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function CurrencyInput({
  value,
  onChange,
  placeholder = '0',
  className = '',
  autoFocus = false,
  ariaLabel = 'Nominal',
  id,
  max = 999_999_999_999,
}) {
  const inputRef = useRef(null)
  const handleChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 12)
    const next = digits ? Math.min(Number(digits), max) : 0
    onChange(next)
  }

  useEffect(() => {
    if (autoFocus) {
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120)
      return () => window.clearTimeout(timer)
    }
  }, [autoFocus])

  return (
    <div className={`relative ${className}`}>
      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-400">
        Rp
      </span>
      <input
        ref={inputRef}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label={ariaLabel}
        value={value ? formatNumber(value) : ''}
        onChange={handleChange}
        placeholder={placeholder}
        className="input-base font-tabular pl-11 text-lg font-extrabold tracking-tight text-white placeholder:text-ink-500"
      />
    </div>
  )
}

export function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-[22px]">
          {title}
        </h2>
        {description && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink-400">{description}</p>}
      </div>
      {action}
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action, compact = false }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.018] px-6 text-center ${
        compact ? 'py-7' : 'py-11'
      }`}
    >
      {Icon && (
        <div className="mb-3 grid h-11 w-11 place-items-center rounded-2xl border border-white/[0.07] bg-white/[0.03] text-ink-400">
          <Icon className="h-5 w-5" />
        </div>
      )}
      <p className="text-sm font-bold text-ink-200">{title}</p>
      {description && <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-ink-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function Toast({ toast, onClose }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!toast) return
    setVisible(true)
    const timer = window.setTimeout(() => setVisible(false), 2800)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (!toast) return null
  const tone = toast.tone || 'success'
  const toneClasses = {
    success: 'border-emerald/25 bg-[#0d201e] text-emerald-soft',
    warning: 'border-coral/25 bg-[#25141c] text-coral-soft',
    info: 'border-indigo/25 bg-[#16182c] text-indigo-soft',
  }
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[100] flex justify-center px-4 sm:bottom-8">
      <div
        className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur-xl transition-all duration-300 ${
          toneClasses[tone] || toneClasses.success
        } ${visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}
      >
        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-white/10">
          {tone === 'warning' ? <Info className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
        </span>
        <span className="text-ink-100">{toast.message}</span>
        <button
          type="button"
          className="ml-1 text-ink-500 transition hover:text-white"
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>,
    document.body,
  )
}

export function SparklePill({ children, tone = 'emerald', icon: Icon = Sparkles }) {
  const style = {
    emerald: 'border-emerald/20 bg-emerald/[0.08] text-emerald-soft',
    indigo: 'border-indigo/20 bg-indigo/[0.09] text-indigo-soft',
    coral: 'border-coral/20 bg-coral/[0.08] text-coral-soft',
    gold: 'border-gold/20 bg-gold/[0.08] text-gold-soft',
    muted: 'border-white/[0.08] bg-white/[0.035] text-ink-300',
  }
  return (
    <span className={`chip ${style[tone] || style.emerald}`}>
      {Icon && <Icon className="h-3 w-3" />}
      {children}
    </span>
  )
}

export function Divider({ className = '' }) {
  return <div className={`h-px w-full bg-white/[0.055] ${className}`} />
}
