import {
  ArrowUpRight,
  CalendarClock,
  LayoutDashboard,
  ReceiptText,
  Route,
  Settings2,
  ShieldCheck,
  Target,
  Wallet,
} from 'lucide-react'
import { formatRupiah } from '../lib/data'
import { Logo } from './ui'

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', short: 'Beranda', icon: LayoutDashboard },
  { id: 'path', label: 'Savings Path', short: 'Path', icon: Route },
  { id: 'history', label: 'Riwayat & Fixed Bills', short: 'Riwayat', icon: ReceiptText },
  { id: 'wishlist', label: 'Wishlist & Investasi', short: 'Wishlist', icon: Target },
]

export function Sidebar({
  activeTab,
  onNavigate,
  allowance,
  split,
  savings,
  walletTotal,
  level,
  onEditPayday,
}) {
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[272px] flex-col border-r border-white/[0.055] bg-[#0A0E17]/85 px-5 pb-5 pt-7 backdrop-blur-xl lg:flex">
      <div className="px-2">
        <Logo />
      </div>

      <div className="mt-10 px-3">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.22em] text-ink-500">Menu utama</p>
      </div>
      <nav className="mt-3 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`group relative flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-[13px] font-semibold transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-emerald/[0.14] to-indigo/[0.06] text-white'
                  : 'text-ink-400 hover:bg-white/[0.035] hover:text-ink-100'
              }`}
            >
              {active && (
                <span className="absolute -left-5 h-7 w-[3px] rounded-r-full bg-emerald shadow-[0_0_14px_rgba(16,185,129,.8)]" />
              )}
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl border transition ${
                  active
                    ? 'border-emerald/20 bg-emerald/10 text-emerald-soft'
                    : 'border-transparent text-ink-500 group-hover:border-white/[0.06] group-hover:bg-white/[0.035] group-hover:text-ink-200'
                }`}
              >
                <Icon className="h-[17px] w-[17px]" strokeWidth={2} />
              </span>
              <span className="flex-1">{item.label}</span>
              {item.id === 'path' && (
                <span className="font-tabular rounded-md bg-indigo/15 px-1.5 py-0.5 text-[9px] font-bold text-indigo-soft">
                  L{level}
                </span>
              )}
              {active && <span className="h-1.5 w-1.5 rounded-full bg-emerald" />}
            </button>
          )
        })}
      </nav>

      <div className="my-7 px-3">
        <div className="h-px w-full bg-white/[0.055]" />
      </div>

      <div className="relative overflow-hidden rounded-[22px] border border-white/[0.07] bg-gradient-to-b from-[#151F35] to-[#101725] p-4">
        <div className="pointer-events-none absolute -right-8 -top-8 h-28 w-28 rounded-full bg-emerald/[0.12] blur-2xl" />
        <div className="relative">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-ink-500">
                Uang saku bulan ini
              </p>
              <p className="font-tabular mt-1.5 font-display text-xl font-bold text-white">
                {formatRupiah(allowance)}
              </p>
            </div>
            <button
              type="button"
              onClick={onEditPayday}
              className="grid h-8 w-8 place-items-center rounded-xl border border-white/[0.08] bg-white/[0.04] text-ink-400 transition hover:border-emerald/25 hover:text-emerald-soft"
              aria-label="Atur ulang uang saku"
            >
              <Settings2 className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-4 flex h-1.5 gap-1 overflow-hidden rounded-full">
            <span className="rounded-full bg-emerald" style={{ width: `${Math.max(0, split.percentages.savings)}%` }} />
            <span className="rounded-full bg-indigo" style={{ width: `${Math.max(0, split.percentages.fixed)}%` }} />
            {split.pockets.map((pocket) => (
              <span
                key={pocket.id}
                className="rounded-full"
                style={{
                  width: `${split.allowance ? Math.min(100, (pocket.amount / split.allowance) * 100) : 0}%`,
                  backgroundColor: pocket.color,
                }}
              />
            ))}
            <span className="rounded-full bg-gold/70" style={{ width: `${Math.max(4, split.percentages.variable)}%` }} />
          </div>
          <div
            className={`mt-3 grid gap-x-2 gap-y-1.5 text-[9.5px] font-semibold text-ink-500 ${
              split.pockets.length > 0 ? 'grid-cols-2' : 'grid-cols-3'
            }`}
          >
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald" />
              Tabungan
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo" />
              Pasti
            </span>
            {split.pockets.length > 0 && (
              <span className="flex items-center gap-1.5">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: split.pockets[0].color }}
                />
                Lain
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold/70" />
              Bebas
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-white/[0.05] pt-3">
            <span className="flex items-center gap-1.5 text-[9.5px] font-semibold text-ink-500">
              <CalendarClock className="h-3 w-3 text-indigo-soft" />
              Keluar hari 1
            </span>
            <span className="font-tabular text-[10.5px] font-bold text-indigo-soft">
              {formatRupiah(split.dayOneCash)}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.055] bg-[#0B1220]/70 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
              <span className="text-[10px] font-semibold text-ink-400">Saldo Path</span>
            </div>
            <span className="font-tabular text-[11px] font-bold text-emerald-soft">
              {formatRupiah(savings)}
            </span>
          </div>

          <div className="mt-2 flex items-center justify-between rounded-xl border border-white/[0.055] bg-[#0B1220]/70 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <Wallet className="h-3.5 w-3.5 text-gold-soft" />
              <span className="text-[10px] font-semibold text-ink-400">Saldo wallet</span>
            </div>
            <span
              className={`font-tabular text-[11px] font-bold ${
                walletTotal < 0 ? 'text-coral-soft' : 'text-gold-soft'
              }`}
            >
              {formatRupiah(walletTotal)}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-auto pt-5">
        <button
          type="button"
          onClick={() => onNavigate('path')}
          className="group flex w-full items-center gap-3 rounded-2xl border border-white/[0.055] bg-white/[0.02] p-3 text-left transition hover:border-white/[0.1] hover:bg-white/[0.04]"
        >
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo to-emerald text-xs font-extrabold text-white">
            R
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-ink-100">Pejuang Rintis</p>
            <p className="mt-0.5 text-[10px] font-medium text-ink-500">
              Level {level} · {formatRupiah(savings)}
            </p>
          </div>
          <ArrowUpRight className="h-4 w-4 text-ink-500 transition group-hover:text-emerald-soft" />
        </button>
        <p className="mt-3 px-1 text-center text-[9px] font-medium text-ink-600">
          Data tersimpan aman di perangkatmu
        </p>
      </div>
    </aside>
  )
}

export function MobileHeader({ level, onEditPayday }) {
  return (
    <header className="sticky top-0 z-30 flex h-[66px] items-center justify-between border-b border-white/[0.055] bg-midnight/85 px-4 backdrop-blur-xl lg:hidden">
      <Logo size="sm" />
      <div className="flex items-center gap-2">
        <span className="font-tabular chip border-indigo/20 bg-indigo/10 text-indigo-soft">
          LEVEL {level}
        </span>
        <button
          type="button"
          onClick={onEditPayday}
          className="btn-icon"
          aria-label="Atur uang saku"
        >
          <Settings2 className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}

export function BottomNav({ activeTab, onNavigate }) {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-white/[0.07] bg-[#0A0F1B]/92 backdrop-blur-2xl lg:hidden">
      <div className="mx-auto grid max-w-lg grid-cols-4 px-2 py-2">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`relative flex flex-col items-center gap-1.5 rounded-xl px-1 py-1.5 transition ${
                active ? 'text-emerald-soft' : 'text-ink-500'
              }`}
            >
              {active && (
                <span className="absolute -top-2 h-[2px] w-7 rounded-full bg-emerald shadow-[0_0_10px_rgba(16,185,129,.8)]" />
              )}
              <span
                className={`grid h-8 w-8 place-items-center rounded-xl transition-all ${
                  active ? 'bg-emerald/10' : ''
                }`}
              >
                <Icon className="h-[18px] w-[18px]" strokeWidth={active ? 2.4 : 2} />
              </span>
              <span className="text-[9.5px] font-bold leading-none">{item.short}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
