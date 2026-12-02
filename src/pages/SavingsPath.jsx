import { useMemo } from 'react'
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Crown,
  LockKeyhole,
  PiggyBank,
  Plus,
  Settings2,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react'
import {
  BADGES,
  LEVELS,
  formatRupiah,
  getLevelOverview,
} from '../lib/data'
import { ProgressBar, RingProgress, SparklePill } from '../components/ui'

function LevelNode({ level, overview, savings, isLast }) {
  const reached = savings >= level.target
  const active = overview.next?.id === level.id
  const locked = !reached && !active
  const Icon = level.icon
  const progressToLevel = active
    ? overview.progress
    : reached
      ? 100
      : Math.max(0, Math.min(100, (savings / level.target) * 100))

  return (
    <div className="relative flex gap-3.5 sm:gap-5">
      {!isLast && (
        <div
          className={`absolute left-[26px] top-[58px] h-[calc(100%-38px)] w-px sm:left-[30px] ${
            reached || active ? 'bg-gradient-to-b from-emerald/50 to-white/[0.06]' : 'bg-white/[0.07]'
          }`}
        >
          {locked && <div className="h-full w-full border-l border-dashed border-white/[0.09]" />}
        </div>
      )}

      <div className="relative z-10 shrink-0 pt-1">
        <div
          className={`relative grid h-[54px] w-[54px] place-items-center rounded-2xl border transition sm:h-[62px] sm:w-[62px] sm:rounded-[20px] ${
            reached
              ? 'border-emerald/30 bg-gradient-to-br from-emerald/25 to-emerald/5 text-emerald-soft shadow-[0_0_30px_-8px_rgba(16,185,129,.45)]'
              : active
                ? 'border-indigo/40 bg-gradient-to-br from-indigo/30 to-emerald/10 text-white shadow-glow-indigo'
                : 'border-white/[0.07] bg-[#0E1626] text-ink-600'
          }`}
        >
          {active && (
            <>
              <span className="absolute -inset-1.5 rounded-[24px] border border-indigo/20 animate-pulse-glow" />
              <span className="absolute -inset-3 rounded-[28px] border border-indigo/10" />
            </>
          )}
          {reached ? (
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
          ) : active ? (
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={2} />
          ) : (
            <LockKeyhole className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          )}
          <span
            className={`absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full border text-[8px] font-extrabold ${
              reached
                ? 'border-emerald/30 bg-[#0B1A18] text-emerald-soft'
                : active
                  ? 'border-indigo/40 bg-[#11152b] text-indigo-soft'
                  : 'border-white/[0.08] bg-[#0E1626] text-ink-500'
            }`}
          >
            {reached ? <Check className="h-3 w-3" strokeWidth={3} /> : level.id}
          </span>
        </div>
      </div>

      <div
        className={`min-w-0 flex-1 rounded-[20px] border p-4 transition-all duration-300 sm:p-4.5 ${
          active
            ? 'border-indigo/25 bg-[linear-gradient(110deg,rgba(99,102,241,.12),rgba(19,27,46,.78))] shadow-[0_0_40px_-22px_rgba(99,102,241,.65)]'
            : reached
              ? 'border-emerald/[0.13] bg-emerald/[0.025]'
              : 'border-white/[0.055] bg-white/[0.018]'
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-ink-500">
                Level {level.id}
              </span>
              {active && (
                <span className="chip border-indigo/25 bg-indigo/15 text-indigo-soft">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute h-full w-full animate-ping rounded-full bg-indigo-soft opacity-70" />
                    <span className="relative h-1.5 w-1.5 rounded-full bg-indigo-soft" />
                  </span>
                  Sedang di sini
                </span>
              )}
              {reached && (
                <span className="chip border-emerald/20 bg-emerald/10 text-emerald-soft">
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                  Tercapai
                </span>
              )}
              {locked && (
                <span className="chip border-white/[0.07] bg-white/[0.03] text-ink-500">
                  <LockKeyhole className="h-2.5 w-2.5" />
                  Terkunci
                </span>
              )}
            </div>
            <h3
              className={`mt-1.5 font-display text-[17px] font-bold tracking-tight sm:text-[19px] ${
                locked ? 'text-ink-400' : 'text-white'
              }`}
            >
              {level.name}
            </h3>
          </div>
          <div className="text-right">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.13em] text-ink-500">Target</p>
            <p
              className={`font-tabular mt-0.5 text-[12px] font-extrabold sm:text-[13px] ${
                reached ? 'text-emerald-soft' : active ? 'text-indigo-soft' : 'text-ink-400'
              }`}
            >
              {formatRupiah(level.target)}
            </p>
          </div>
        </div>

        <p
          className={`mt-2 max-w-md text-[10px] leading-relaxed ${
            locked ? 'text-ink-600' : 'text-ink-400'
          }`}
        >
          {level.description}
        </p>

        {active && (
          <div className="mt-3">
            <div className="mb-1.5 flex items-center justify-between text-[9px] font-semibold">
              <span className="text-ink-500">
                {formatRupiah(Math.max(0, level.target - savings))} lagi
              </span>
              <span className="font-tabular text-indigo-soft">{Math.round(progressToLevel)}%</span>
            </div>
            <ProgressBar value={progressToLevel} tone="indigo" height="h-1.5" shimmer />
          </div>
        )}

        <div
          className={`mt-3 flex items-start gap-2 rounded-xl border px-2.5 py-2 ${
            reached
              ? 'border-emerald/10 bg-emerald/[0.04]'
              : active
                ? 'border-indigo/10 bg-indigo/[0.04]'
                : 'border-white/[0.04] bg-white/[0.015]'
          }`}
        >
          <Sparkles
            className={`mt-px h-3 w-3 shrink-0 ${
              reached ? 'text-emerald' : active ? 'text-indigo-soft' : 'text-ink-600'
            }`}
          />
          <div className="min-w-0">
            <p className="text-[8px] font-extrabold uppercase tracking-[0.12em] text-ink-500">
              {reached ? 'Unlocked' : 'Hadiah level'}
            </p>
            <p
              className={`mt-0.5 text-[10px] font-semibold ${
                reached ? 'text-emerald-soft' : active ? 'text-ink-100' : 'text-ink-500'
              }`}
            >
              {level.unlock}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function BadgeCollection({ savings }) {
  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow">Koleksi badge</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Jejak perjalananmu</h3>
        </div>
        <span className="font-tabular chip border-white/[0.07] bg-white/[0.03] text-ink-400">
          {BADGES.filter((badge) => savings >= badge.threshold).length}/{BADGES.length}
        </span>
      </div>
      <div className="mt-4 grid grid-cols-5 gap-1.5">
        {BADGES.map((badge) => {
          const Icon = badge.icon
          const unlocked = savings >= badge.threshold
          return (
            <div key={badge.id} className="group relative flex flex-col items-center gap-2">
              <div
                className={`grid h-10 w-full place-items-center rounded-xl border transition ${
                  unlocked
                    ? 'border-gold/20 bg-gradient-to-b from-gold/15 to-transparent text-gold-soft'
                    : 'border-white/[0.06] bg-white/[0.02] text-ink-600'
                }`}
              >
                {unlocked ? <Icon className="h-[18px] w-[18px]" /> : <LockKeyhole className="h-3.5 w-3.5" />}
              </div>
              <span
                className={`truncate text-[7.5px] font-bold uppercase tracking-wide ${
                  unlocked ? 'text-ink-300' : 'text-ink-600'
                }`}
              >
                {badge.name}
              </span>
              <div className="pointer-events-none absolute -top-3 left-1/2 z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-white/10 bg-[#0B1220] px-2 py-1 text-[8px] font-semibold text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                {unlocked ? 'Terbuka' : `Butuh ${formatRupiah(badge.threshold)}`}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}

export function SavingsPath({ state, onOpenBonus, onAdjustSavings, onNavigate }) {
  const overview = useMemo(() => getLevelOverview(state.savings), [state.savings])
  const current = overview.next || overview.current
  const nextUnlock = overview.next?.unlock || 'Semua fitur terbuka'
  const currentProgress = overview.completed ? 100 : overview.progress

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Gamified savings</p>
          <h1 className="mt-2 font-display text-[28px] font-bold tracking-[-0.04em] text-white sm:text-[32px]">
            Savings Path
          </h1>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-ink-400 sm:text-[13px]">
            Setiap level adalah bukti kecil bahwa kamu bisa. Naikkan saldo, buka kemampuan baru.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onAdjustSavings}
            className="btn-secondary h-10 px-4 text-[11px]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Sesuaikan saldo
          </button>
          <button type="button" onClick={onOpenBonus} className="btn-primary h-10 px-4 text-[11px]">
            <Plus className="h-3.5 w-3.5" />
            Tambah Bonus ke Path
          </button>
        </div>
      </div>

      <section className="card relative mt-6 overflow-hidden bg-[radial-gradient(circle_at_85%_-10%,rgba(99,102,241,.18),transparent_42%),radial-gradient(circle_at_8%_120%,rgba(16,185,129,.12),transparent_44%)] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/[0.045]" />
        <div className="pointer-events-none absolute -right-4 -top-12 h-40 w-40 rounded-full border border-white/[0.045]" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-emerald/10 text-emerald">
                <PiggyBank className="h-3.5 w-3.5" />
              </span>
              <p className="eyebrow">Total saldo tabungan</p>
            </div>
            <p className="font-tabular mt-3 font-display text-[36px] font-bold leading-none tracking-[-0.045em] text-white sm:text-[44px]">
              {formatRupiah(state.savings)}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <SparklePill tone={overview.completed ? 'gold' : 'indigo'} icon={Crown}>
                Level {overview.next ? overview.next.id : 5}
                {overview.completed ? ' · Max' : ''}
              </SparklePill>
              <span className="text-[10px] font-medium text-ink-500">
                {overview.completed
                  ? 'Semua level berhasil kamu tuntaskan.'
                  : `${formatRupiah(overview.remainingToNext)} lagi menuju ${overview.next?.name}`}
              </span>
            </div>

            <div className="mt-5 max-w-xl">
              <div className="mb-2 flex items-center justify-between text-[9px] font-semibold">
                <span className="text-ink-500">Perjalanan total ke Level 5</span>
                <span className="font-tabular text-ink-300">
                  {formatRupiah(state.savings)} / {formatRupiah(LEVELS[4].target)}
                </span>
              </div>
              <ProgressBar value={overview.totalProgress} tone={overview.completed ? 'gold' : 'emerald'} height="h-2" shimmer />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:flex-col sm:gap-2">
            <RingProgress
              value={currentProgress}
              size={118}
              stroke={8}
              tone={overview.completed ? 'gold' : 'indigo'}
            >
              <div className="text-center">
                <p className="font-display text-[27px] font-bold leading-none text-white">
                  {overview.next ? `L${overview.next.id}` : 'MAX'}
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.16em] text-ink-500">
                  {overview.next ? `${Math.round(currentProgress)}% siap` : 'Selesai'}
                </p>
              </div>
            </RingProgress>
            <p className="max-w-[150px] text-[9px] leading-relaxed text-ink-500 sm:text-center">
              {overview.next ? `Progres menuju ${overview.next.name}` : 'Kamu sudah di puncak peta.'}
            </p>
          </div>
        </div>

        <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.06] bg-[#0B1220]/55 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo/10 text-indigo-soft">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <div>
              <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-ink-500">Hadiah berikutnya</p>
              <p className="mt-0.5 text-[10.5px] font-bold text-ink-100">{nextUnlock}</p>
            </div>
          </div>
          <p className="font-tabular text-[10px] font-semibold text-ink-400">
            {overview.next ? `${formatRupiah(overview.remainingToNext)} lagi` : 'Semua hadiah terbuka'}
          </p>
        </div>
      </section>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <section className="card p-5 sm:p-6 xl:col-span-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Peta level</p>
              <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">Perjalananmu</h2>
            </div>
            <div className="hidden items-center gap-3 text-[8.5px] font-semibold text-ink-500 sm:flex">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald" /> Tercapai</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-indigo" /> Sekarang</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-ink-600" /> Terkunci</span>
            </div>
          </div>

          <div className="mt-6 space-y-3.5 sm:space-y-4">
            {LEVELS.map((level, index) => (
              <LevelNode
                key={level.id}
                level={level}
                overview={overview}
                savings={state.savings}
                isLast={index === LEVELS.length - 1}
              />
            ))}
          </div>
        </section>

        <aside className="space-y-4 xl:col-span-4">
          <BadgeCollection savings={state.savings} />

          <section className="card overflow-hidden p-5">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-gold/10 text-gold-soft">
                <Target className="h-4 w-4" />
              </span>
              <div>
                <p className="eyebrow">Percepat langkah</p>
                <h3 className="mt-0.5 text-sm font-bold text-white">Tambahan kecil berarti</h3>
              </div>
            </div>
            <p className="mt-3 text-[10.5px] leading-relaxed text-ink-400">
              Sisihkan bonus, uang kembalian, atau hadiah jadi saldo Path. Setiap rupiah mendekatkan level berikutnya.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {[10_000, 25_000, 50_000].map((value) => (
                <div key={value} className="rounded-xl border border-white/[0.06] bg-white/[0.025] px-2 py-2 text-center">
                  <p className="font-tabular text-[10px] font-bold text-ink-200">{formatRupiah(value)}</p>
                  <p className="mt-0.5 text-[7.5px] font-medium text-ink-500">contoh bonus</p>
                </div>
              ))}
            </div>
            <button type="button" onClick={onOpenBonus} className="btn-primary mt-3 w-full py-2.5 text-[11px]">
              <Plus className="h-3.5 w-3.5" />
              Tambah Bonus
            </button>
          </section>

          <section className="rounded-2xl border border-indigo/15 bg-indigo/[0.045] p-4">
            <div className="flex gap-2.5">
              <CircleHelp className="mt-0.5 h-4 w-4 shrink-0 text-indigo-soft" />
              <div>
                <p className="text-[10.5px] font-bold text-ink-100">Kenapa level 3 penting?</p>
                <p className="mt-1 text-[9.5px] leading-relaxed text-ink-500">
                  Tab Investasi terbuka setelah dana daruratmu mencapai Rp 1.000.000.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('wishlist')}
                  className="mt-2 flex items-center gap-1 text-[9px] font-bold text-indigo-soft hover:text-white"
                >
                  Cek tab investasi <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </section>

          <section className="flex items-center gap-3 rounded-2xl border border-white/[0.055] bg-white/[0.018] px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/[0.04] text-ink-400">
              <Trophy className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-ink-200">Level maksimal</p>
              <p className="mt-0.5 text-[9px] text-ink-500">Index Explorer · Rp 2.500.000</p>
            </div>
            <ArrowUpRight className="ml-auto h-3.5 w-3.5 text-ink-600" />
          </section>
        </aside>
      </div>
    </div>
  )
}
