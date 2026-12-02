import { useEffect, useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronRight,
  Coins,
  Flame,
  Gift,
  Info,
  Pencil,
  PiggyBank,
  Plus,
  ReceiptText,
  Repeat,
  Settings2,
  Sparkles,
  TrendingDown,
  Wallet,
} from 'lucide-react'
import {
  QUICK_CATEGORIES,
  EXPENSE_META,
  formatLongDate,
  formatRupiah,
  formatShortDate,
  formatTime,
  getBillIcon,
  getGreeting,
  getLevelOverview,
  getSplit,
  getTimingLabel,
  getWalletIcon,
  getWalletTypeLabel,
  matchEnvelope,
  normalizeCategoryName,
} from '../lib/data'
import { CurrencyInput, EmptyState, ProgressBar, RingProgress } from '../components/ui'

const TONE = {
  emerald: {
    text: 'text-emerald-soft',
    subtle: 'text-emerald',
    bg: 'bg-emerald',
    soft: 'bg-emerald/10',
    border: 'border-emerald/20',
    ring: 'emerald',
    gradient:
      'bg-[radial-gradient(circle_at_85%_10%,rgba(16,185,129,.16),transparent_38%),radial-gradient(circle_at_8%_100%,rgba(99,102,241,.08),transparent_45%)]',
  },
  gold: {
    text: 'text-gold-soft',
    subtle: 'text-gold',
    bg: 'bg-gold',
    soft: 'bg-gold/10',
    border: 'border-gold/20',
    ring: 'gold',
    gradient:
      'bg-[radial-gradient(circle_at_85%_10%,rgba(245,158,11,.15),transparent_38%),radial-gradient(circle_at_8%_100%,rgba(99,102,241,.07),transparent_45%)]',
  },
  coral: {
    text: 'text-coral-soft',
    subtle: 'text-coral',
    bg: 'bg-coral',
    soft: 'bg-coral/10',
    border: 'border-coral/20',
    ring: 'coral',
    gradient:
      'bg-[radial-gradient(circle_at_85%_10%,rgba(244,63,94,.15),transparent_38%),radial-gradient(circle_at_8%_100%,rgba(99,102,241,.07),transparent_45%)]',
  },
}

const DAY_LABELS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

function WalletStrip({ wallets, paydayWalletId, onPaydayIncome, onEditPayday, onTransfer }) {
  const total = wallets.reduce((sum, wallet) => sum + wallet.balance, 0)
  return (
    <section className="card relative mt-6 overflow-hidden p-4 sm:p-5">
      <div className="pointer-events-none absolute -right-12 -top-16 h-40 w-40 rounded-full bg-gold/[0.08] blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Uang riil kamu</p>
          <div className="mt-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <p
              className={`font-tabular font-display text-[26px] font-bold tracking-tight ${
                total < 0 ? 'text-coral-soft' : 'text-white'
              }`}
            >
              {formatRupiah(total)}
            </p>
            <span className="text-[10px] font-medium text-ink-500">
              di {wallets.length} wallet
            </span>
          </div>
          <p className="mt-1 max-w-md text-[10px] leading-relaxed text-ink-500">
            Saldo awal ditambah uang saku yang sudah masuk. Setiap pengeluaran memotong
            wallet yang kamu pilih.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onEditPayday}
            className="btn-secondary h-9 px-3 text-[10px]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Atur wallet
          </button>
          <button
            type="button"
            onClick={onTransfer}
            disabled={wallets.length < 2}
            className="btn-secondary h-9 px-3 text-[10px] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            Transfer
          </button>
          <button
            type="button"
            onClick={onPaydayIncome}
            className="btn-primary h-9 px-3 text-[10px]"
          >
            <ArrowDownLeft className="h-3.5 w-3.5" />
            Uang saku masuk
          </button>
        </div>
      </div>

      <div className="relative mt-4 grid gap-2 sm:grid-cols-3">
        {wallets.map((wallet) => {
          const Icon = getWalletIcon(wallet.type)
          const primary = wallet.id === paydayWalletId
          return (
            <div
              key={wallet.id}
              className={`rounded-2xl border px-3 py-2.5 ${
                primary
                  ? 'border-emerald/20 bg-emerald/[0.045]'
                  : 'border-white/[0.055] bg-white/[0.025]'
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                  style={{ backgroundColor: `${wallet.color}1F`, color: wallet.color }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[10.5px] font-bold text-ink-100">
                    {wallet.name}
                  </p>
                  <p className="truncate text-[8px] font-semibold uppercase tracking-wide text-ink-500">
                    {getWalletTypeLabel(wallet.type)}
                    {primary ? ' · tujuan uang saku' : ''}
                  </p>
                </div>
              </div>
              <p
                className={`font-tabular mt-2 text-sm font-extrabold ${
                  wallet.balance < 0 ? 'text-coral-soft' : 'text-white'
                }`}
              >
                {formatRupiah(wallet.balance)}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}

function SafeToSpendCard({ finance, split, onViewWeek }) {
  const tone = TONE[finance.tone]
  const availablePercent = Math.max(0, 100 - finance.spentPercent)
  const isOver = finance.safeToSpend < 0
  const statusLabel =
    finance.spentPercent >= 90
      ? 'Hampir habis'
      : finance.spentPercent >= 65
        ? 'Mulai tipis'
        : 'Masih aman'

  return (
    <section className={`card relative overflow-hidden p-5 sm:p-7 ${tone.gradient}`}>
      <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full border border-white/[0.035]" />
      <div className="pointer-events-none absolute -right-2 -top-8 h-32 w-32 rounded-full border border-white/[0.035]" />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className={`relative flex h-2 w-2`}>
              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-60 ${tone.bg}`} />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${tone.bg}`} />
            </span>
            <p className="eyebrow">Sisa jatah bebas minggu ini</p>
          </div>
          <span className={`chip ${tone.border} ${tone.soft} ${tone.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${tone.bg}`} />
            {statusLabel}
          </span>
        </div>

        <div className="mt-5 flex items-end justify-between gap-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <p className={`font-tabular font-display text-[38px] font-bold leading-none tracking-[-0.045em] sm:text-[48px] ${tone.text}`}>
                {formatRupiah(Math.abs(finance.safeToSpend))}
              </p>
              {isOver && (
                <span className="text-[10px] font-bold uppercase tracking-wider text-coral-soft">Lewat jatah</span>
              )}
            </div>
            <p className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-medium text-ink-400">
              <span>Terpakai {formatRupiah(finance.weeklySpent)}</span>
              <span className="h-1 w-1 rounded-full bg-ink-600" />
              <span>dari {formatRupiah(finance.weeklyBudget)}</span>
            </p>
          </div>

          <div className="hidden shrink-0 sm:block">
            <RingProgress value={availablePercent} size={104} stroke={7} tone={tone.ring}>
              <div className="text-center">
                <p className={`font-tabular font-display text-[22px] font-bold leading-none ${tone.text}`}>
                  {Math.round(availablePercent)}%
                </p>
                <p className="mt-1 text-[8px] font-bold uppercase tracking-[0.14em] text-ink-500">Tersisa</p>
              </div>
            </RingProgress>
          </div>
        </div>

        <div className="mt-6">
          <ProgressBar value={finance.spentPercent} tone={finance.tone} height="h-2.5" shimmer />
          <div className="mt-2 flex items-center justify-between text-[9.5px] font-semibold text-ink-500">
            <span className="flex items-center gap-1.5">
              <TrendingDown className="h-3 w-3" />
              {formatRupiah(finance.weeklySpent)} terpakai
            </span>
            <span>{Math.min(100, Math.round(finance.spentPercent))}% dari jatah</span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border border-white/[0.055] bg-[#0B1220]/50 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-500">Aman / hari</p>
            <p className="font-tabular mt-1 text-xs font-extrabold text-ink-100 sm:text-[13px]">
              {formatRupiah(Math.max(0, Math.round(finance.safeToSpend / finance.daysLeft)))}
            </p>
          </div>
          <div className="rounded-2xl border border-white/[0.055] bg-[#0B1220]/50 px-3 py-2.5 backdrop-blur-sm">
            <p className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-500">Sisa hari</p>
            <p className="font-tabular mt-1 text-xs font-extrabold text-ink-100 sm:text-[13px]">
              {finance.daysLeft} hari
            </p>
          </div>
          <button
            type="button"
            onClick={onViewWeek}
            className="group flex items-center justify-between rounded-2xl border border-white/[0.055] bg-[#0B1220]/50 px-3 py-2.5 text-left backdrop-blur-sm transition hover:border-white/15 hover:bg-white/[0.06]"
          >
            <div>
              <p className="text-[8.5px] font-bold uppercase tracking-[0.1em] text-ink-500">Pekan</p>
              <p className="mt-1 text-xs font-extrabold text-ink-100 sm:text-[13px]">Ke-{finance.weekNumber}</p>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-ink-500 transition group-hover:translate-x-0.5 group-hover:text-white" />
          </button>
        </div>

        <p className="mt-4 flex items-start gap-1.5 text-[9.5px] font-medium leading-relaxed text-ink-500">
          <Info className="mt-0.5 h-3 w-3 shrink-0" />
          <span>
            Jatah mingguan {formatRupiah(split.weeklyAllowance)}
            {split.weeklyPlannedPerWeek > 0
              ? `, sudah dipotong ${formatRupiah(split.weeklyPlannedPerWeek)} untuk pos mingguan.`
              : '.'}{' '}
            Transaksi di pos kategori memotong saldo posnya sendiri. Reset tiap Senin.
          </span>
        </p>
      </div>
    </section>
  )
}

function LevelMiniCard({ savings, onNavigate }) {
  const overview = useMemo(() => getLevelOverview(savings), [savings])
  const current = overview.next || overview.current
  return (
    <section className="card relative flex flex-col overflow-hidden bg-[radial-gradient(circle_at_100%_0%,rgba(99,102,241,.16),transparent_44%)] p-5">
      <div className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full border border-indigo/10" />
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-xl border border-indigo/20 bg-indigo/10 text-indigo-soft">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="text-[9px] font-extrabold uppercase tracking-[0.17em] text-ink-500">Savings Path</p>
            <p className="mt-0.5 text-[11px] font-bold text-ink-200">
              {overview.completed ? 'Semua level selesai' : `Level ${current?.id} · ${current?.name}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onNavigate}
          className="grid h-8 w-8 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.035] text-ink-400 transition hover:border-indigo/30 hover:text-indigo-soft"
          aria-label="Buka Savings Path"
        >
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="relative mt-5">
        <p className="font-tabular font-display text-[28px] font-bold tracking-tight text-white">
          {formatRupiah(savings)}
        </p>
        <div className="mt-1 flex items-center gap-1.5 text-[10px] font-medium text-ink-500">
          <PiggyBank className="h-3 w-3 text-emerald" />
          Saldo tabungan terkumpul
        </div>
      </div>

      <div className="relative mt-auto pt-5">
        <div className="mb-2 flex items-center justify-between text-[9.5px] font-semibold">
          <span className="text-ink-500">
            {overview.completed ? 'Level maksimal tercapai' : `Menuju ${current?.name}`}
          </span>
          <span className="font-tabular text-indigo-soft">{Math.round(overview.progress)}%</span>
        </div>
        <ProgressBar value={overview.progress} tone="indigo" height="h-2" />
        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, index) => {
              const level = index + 1
              const reached = overview.achievedCount >= level
              return (
                <span
                  key={level}
                  className={`grid h-4 w-4 place-items-center rounded-full border text-[7px] font-extrabold ${
                    reached
                      ? 'border-emerald/30 bg-emerald/15 text-emerald-soft'
                      : 'border-white/[0.08] bg-white/[0.025] text-ink-600'
                  }`}
                >
                  {reached ? <Check className="h-2.5 w-2.5" /> : level}
                </span>
              )
            })}
          </div>
          <button
            type="button"
            onClick={onNavigate}
            className="flex items-center gap-1 text-[10px] font-bold text-indigo-soft transition hover:text-white"
          >
            Lihat peta
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </section>
  )
}

function QuickLogCard({ onLog, safeToSpend, envelopes, wallets = [], paydayWalletId }) {
  const [amount, setAmount] = useState(0)
  const [note, setNote] = useState('')
  const [selectedWalletId, setSelectedWalletId] = useState(paydayWalletId)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!wallets.some((wallet) => wallet.id === selectedWalletId)) {
      setSelectedWalletId(
        wallets.find((wallet) => wallet.id === paydayWalletId)?.id || wallets[0]?.id || '',
      )
    }
  }, [wallets, paydayWalletId, selectedWalletId])

  const selectedWallet =
    wallets.find((wallet) => wallet.id === selectedWalletId) || wallets[0]

  const options = useMemo(() => {
    const envelopeOptions = envelopes.map((envelope) => ({
      key: `env-${envelope.id}`,
      name: envelope.name,
      short: envelope.name,
      envelopeId: envelope.id,
      icon: envelope.icon,
      color: envelope.color,
      bg: envelope.bg,
      kind: 'envelope',
      remaining: envelope.remaining,
      over: envelope.over,
      dayMode: envelope.dayMode,
      dayCount: envelope.dayCount,
      dailyAmount: envelope.dailyAmount,
    }))
    const used = new Set(
      envelopeOptions.map((option) => normalizeCategoryName(option.name)),
    )
    const freeOptions = QUICK_CATEGORIES.filter(
      (item) => !used.has(normalizeCategoryName(item.name)),
    ).map((item) => ({
      ...item,
      key: `free-${item.id}`,
      short: item.short,
      envelopeId: null,
      kind: 'free',
    }))
    return [...envelopeOptions, ...freeOptions]
  }, [envelopes])

  const [selectedKey, setSelectedKey] = useState(options[0]?.key || '')
  useEffect(() => {
    if (!options.some((option) => option.key === selectedKey)) {
      setSelectedKey(options[0]?.key || '')
    }
  }, [options, selectedKey])

  const selected = options.find((option) => option.key === selectedKey) || options[0]
  const fromEnvelope = selected?.kind === 'envelope'

  const submit = (event) => {
    event.preventDefault()
    if (!amount || amount <= 0 || !selected) return
    setSubmitting(true)
    onLog({
      amount,
      category: selected.name,
      envelopeId: selected.envelopeId,
      note: note.trim() || selected.name,
      walletId: selectedWallet?.id || null,
    })
    setAmount(0)
    setNote('')
    window.setTimeout(() => setSubmitting(false), 350)
  }

  return (
    <section className="card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Quick log</p>
          <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
            Catat pengeluaran
          </h2>
        </div>
        <span className="chip border-white/[0.08] bg-white/[0.035] text-ink-400">
          {fromEnvelope ? <Coins className="h-3 w-3" /> : <Wallet className="h-3 w-3" />}
          {fromEnvelope ? 'Saldo pos' : 'Jatah bebas'}
        </span>
      </div>

      <form onSubmit={submit} className="mt-5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <CurrencyInput
            value={amount}
            onChange={setAmount}
            placeholder="0"
            ariaLabel="Nominal pengeluaran"
            className="flex-1"
          />
          <button
            type="submit"
            disabled={!amount}
            className="btn-primary h-[50px] shrink-0 px-5 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Catat
          </button>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-[10px] font-bold text-ink-500">Pilih kategori / pos</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {options.map((item) => {
              const Icon = item.icon
              const active = selected?.key === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedKey(item.key)}
                  className={`flex min-w-0 items-center gap-2 rounded-xl border px-2.5 py-2.5 text-left transition ${
                    active
                      ? 'border-white/20 bg-white/[0.075]'
                      : 'border-white/[0.06] bg-white/[0.025] hover:border-white/10 hover:bg-white/[0.045]'
                  }`}
                >
                  <span
                    className="grid h-6 w-6 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: item.bg, color: item.color }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-[10px] font-bold ${
                        active ? 'text-white' : 'text-ink-400'
                      }`}
                    >
                      {item.short}
                    </span>
                    <span
                      className={`mt-0.5 block truncate text-[8px] font-semibold ${
                        item.kind === 'envelope'
                          ? item.over
                            ? 'text-coral-soft'
                            : 'text-emerald-soft'
                          : 'text-ink-500'
                      }`}
                    >
                      {item.kind === 'envelope'
                        ? item.over
                          ? `Lewat ${formatRupiah(Math.abs(item.remaining))}`
                          : `Sisa ${formatRupiah(item.remaining)}`
                        : 'Jatah bebas'}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {wallets.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[10px] font-bold text-ink-500">Sumber dana</p>
            <div className="flex flex-wrap gap-1.5">
              {wallets.map((wallet) => {
                const Icon = getWalletIcon(wallet.type)
                const active = selectedWallet?.id === wallet.id
                return (
                  <button
                    key={wallet.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedWalletId(wallet.id)}
                    className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[9px] font-bold transition ${
                      active
                        ? 'border-emerald/30 bg-emerald/[0.07] text-white'
                        : 'border-white/[0.06] bg-white/[0.025] text-ink-400 hover:border-white/15'
                    }`}
                  >
                    <Icon className="h-3 w-3" style={{ color: wallet.color }} />
                    <span>{wallet.name}</span>
                    <span
                      className={`font-tabular text-[8.5px] ${
                        wallet.balance < 0 ? 'text-coral-soft' : 'text-ink-500'
                      }`}
                    >
                      {formatRupiah(wallet.balance)}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <input
          type="text"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          maxLength={48}
          placeholder="Catatan (opsional) — mis. nasi goreng kantin"
          className="mt-3 w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-emerald/30"
        />

        {fromEnvelope && selected?.dayMode && selected.dailyAmount > 0 && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald/12 bg-emerald/[0.04] px-3 py-2">
            <p className="flex items-center gap-1.5 text-[9px] font-semibold text-ink-400">
              <CalendarDays className="h-3 w-3 text-emerald" />
              {selected.dayCount} hari aktif · {formatRupiah(selected.dailyAmount)}/hari
            </p>
            <button
              type="button"
              onClick={() => setAmount(selected.dailyAmount)}
              className="rounded-lg border border-emerald/25 bg-emerald/10 px-2 py-1 text-[8.5px] font-bold text-emerald-soft transition hover:bg-emerald/15"
            >
              Isi jatah harian
            </button>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-start gap-1.5 text-[9.5px] font-medium text-ink-500">
            <Info className="mt-0.5 h-3 w-3 shrink-0" />
            {fromEnvelope
              ? `Memotong saldo pos ${selected?.name}, bukan jatah bebas.`
              : 'Memotong jatah bebas mingguan.'}
          </p>
          <p className="font-tabular text-[9.5px] font-semibold text-ink-500">
            {fromEnvelope ? (
              <>
                {selected?.over ? 'Lewat pos: ' : 'Sisa pos: '}
                <span className={selected?.over ? 'text-coral-soft' : 'text-emerald-soft'}>
                  {selected?.over
                    ? formatRupiah(Math.abs(selected?.remaining || 0))
                    : formatRupiah(Math.max(0, selected?.remaining || 0))}
                </span>
              </>
            ) : (
              <>
                {safeToSpend < 0 ? 'Lewat jatah: ' : 'Sisa saat ini: '}
                <span className={safeToSpend < 0 ? 'text-coral-soft' : 'text-emerald-soft'}>
                  {formatRupiah(Math.abs(safeToSpend))}
                </span>
              </>
            )}
          </p>
        </div>
      </form>
    </section>
  )
}

function PlanCard({ split, onEditPayday }) {
  const pct = (value) => (split.allowance ? Math.min(100, (value / split.allowance) * 100) : 0)
  const mainRows = [
    { label: 'Tabungan Path', value: split.savings, color: 'bg-emerald', accent: 'text-emerald-soft', icon: PiggyBank },
    { label: 'Pengeluaran Pasti', value: split.fixedTotal, color: 'bg-indigo', accent: 'text-indigo-soft', icon: ReceiptText },
    { label: 'Anggaran Bebas', value: split.variable, color: 'bg-gold', accent: 'text-gold-soft', icon: Wallet },
  ]

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow">Rencana bulan ini</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Pembagian uang sakumu</h3>
        </div>
        <button
          type="button"
          onClick={onEditPayday}
          className="btn-icon h-8 w-8"
          aria-label="Atur ulang pembagian"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-4 flex h-2 gap-1 overflow-hidden rounded-full">
        <span className="rounded-full bg-emerald" style={{ width: `${pct(split.savings)}%` }} />
        <span className="rounded-full bg-indigo" style={{ width: `${pct(split.fixedTotal)}%` }} />
        {split.pockets.map((pocket) => (
          <span
            key={pocket.id}
            className="rounded-full"
            style={{ width: `${pct(pocket.amount)}%`, backgroundColor: pocket.color }}
          />
        ))}
        <span
          className="rounded-full bg-gold"
          style={{ width: `${Math.max(split.variable ? 4 : 0, pct(split.variable))}%` }}
        />
      </div>

      <div className="mt-4 space-y-2">
        {mainRows.map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="flex items-center gap-2.5">
              <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${item.color}`} />
              <Icon className="h-3 w-3 shrink-0 text-ink-500" />
              <span className="flex-1 text-[10.5px] font-semibold text-ink-300">{item.label}</span>
              <span className={`font-tabular text-[11px] font-bold ${item.accent}`}>{formatRupiah(item.value)}</span>
            </div>
          )
        })}
        {split.pockets.map((pocket) => (
          <div key={pocket.id} className="flex items-center gap-2.5">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full"
              style={{ backgroundColor: pocket.color }}
            />
            <Coins className="h-3 w-3 shrink-0 text-ink-500" />
            <span className="min-w-0 flex-1 truncate text-[10.5px] font-semibold text-ink-300">
              {pocket.name}
            </span>
            <span className="font-tabular text-[11px] font-bold" style={{ color: pocket.color }}>
              {formatRupiah(pocket.amount)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-indigo/12 bg-indigo/[0.04] px-2.5 py-2">
          <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wide text-indigo-soft">
            <CalendarClock className="h-2.5 w-2.5" />
            Keluar hari 1
          </p>
          <p className="font-tabular mt-0.5 text-[11px] font-extrabold text-white">
            {formatRupiah(split.dayOneCash)}
          </p>
        </div>
        <div className="rounded-xl border border-gold/12 bg-gold/[0.04] px-2.5 py-2">
          <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wide text-gold-soft">
            <Repeat className="h-2.5 w-2.5" />
            Jatah mingguan
          </p>
          <p className="font-tabular mt-0.5 text-[11px] font-extrabold text-white">
            {formatRupiah(split.weeklyAllowance)}
          </p>
        </div>
      </div>

      <div className="mt-2 flex items-center justify-between rounded-xl bg-white/[0.025] px-3 py-2.5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-gold/10 text-gold-soft">
            <Coins className="h-3 w-3" />
          </span>
          <span className="text-[10px] font-semibold text-ink-400">
            Bebas / minggu · {split.weeksPerMonth} minggu
          </span>
        </div>
        <span className="font-tabular text-xs font-extrabold text-gold-soft">{formatRupiah(split.weekly)}</span>
      </div>
    </section>
  )
}

function FixedBillsMini({ bills, fixedBills, envelopes, onToggle, onNavigate }) {
  const visibleBills = bills.filter((bill) => bill.amount > 0)
  const paidCount = visibleBills.filter(
    (bill) => fixedBills.find((item) => item.id === bill.id)?.paid,
  ).length
  return (
    <section className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">Tagihan pasti</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Bereskan yang wajib</h3>
        </div>
        <span className="font-tabular chip border-indigo/20 bg-indigo/[0.08] text-indigo-soft">
          {visibleBills.length ? `${paidCount}/${visibleBills.length} lunas` : 'Belum diatur'}
        </span>
      </div>

      <div className="mt-3.5 space-y-1">
        {visibleBills.length === 0 && (
          <p className="rounded-xl border border-dashed border-white/[0.08] px-3 py-4 text-center text-[10px] text-ink-500">
            Belum ada tagihan pasti. Isi pos contoh lewat Atur Uang Saku.
          </p>
        )}
        {visibleBills.map((bill) => {
          const Icon = getBillIcon(bill.iconKey)
          const paid = fixedBills.find((item) => item.id === bill.id)?.paid
          const envelope = envelopes.find((item) => item.id === bill.id)
          const remaining = envelope ? envelope.remaining : bill.amount
          const over = remaining < 0
          return (
            <button
              key={bill.id}
              type="button"
              onClick={() => onToggle(bill.id)}
              className="flex w-full items-center gap-2.5 rounded-xl px-1 py-2 text-left transition hover:bg-white/[0.025]"
            >
              <span
                className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
                  paid
                    ? 'border-emerald bg-emerald text-[#04150f]'
                    : 'border-white/15 bg-transparent text-transparent'
                }`}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              <Icon className={`h-3.5 w-3.5 shrink-0 ${paid ? 'text-ink-600' : 'text-ink-400'}`} />
              <span className="min-w-0 flex-1">
                <span
                  className={`block truncate text-[10.5px] font-semibold ${
                    paid ? 'text-ink-500 line-through' : 'text-ink-200'
                  }`}
                >
                  {bill.name}
                </span>
                <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[7.5px] font-bold uppercase tracking-wide">
                  <span
                    className={
                      bill.timing === 'weekly' ? 'text-gold/80' : 'text-indigo/80'
                    }
                  >
                    {getTimingLabel(bill.timing)}
                  </span>
                  <span className={over ? 'text-coral-soft' : 'text-emerald-soft'}>
                    {over
                      ? `Lewat ${formatRupiah(Math.abs(remaining))}`
                      : `Sisa ${formatRupiah(remaining)}`}
                  </span>
                  {bill.dayMode && envelope?.dayCount > 0 && (
                    <span className="text-emerald/80">
                      {envelope.dayCount} hari · {formatRupiah(envelope.dailyAmount)}/hari
                    </span>
                  )}
                </span>
              </span>
              <span className="font-tabular shrink-0 text-[10px] font-bold text-ink-400">
                {formatRupiah(bill.amount)}
              </span>
            </button>
          )
        })}
      </div>

      <button
        type="button"
        onClick={onNavigate}
        className="mt-2 flex w-full items-center justify-center gap-1 border-t border-white/[0.055] pt-3 text-[10px] font-bold text-indigo-soft transition hover:text-white"
      >
        Lihat semua tagihan
        <ChevronRight className="h-3 w-3" />
      </button>
    </section>
  )
}

function WeeklyChart({ transactions, weekInfo, weeklyBudget }) {
  const days = useMemo(() => {
    const result = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekInfo.start)
      date.setDate(date.getDate() + index)
      return {
        date,
        label: DAY_LABELS[index],
        amount: 0,
      }
    })
    transactions.forEach((transaction) => {
      if (transaction.type !== 'expense') return
      const transactionDate = new Date(transaction.date)
      const start = new Date(weekInfo.start)
      const diff = Math.floor((transactionDate - start) / 86_400_000)
      if (diff >= 0 && diff < 7) result[diff].amount += transaction.amount
    })
    return result
  }, [transactions, weekInfo.start])
  const max = Math.max(...days.map((day) => day.amount), 1)
  const todayIndex = weekInfo.dayIndex
  const total = days.reduce((sum, day) => sum + day.amount, 0)

  return (
    <section className="card flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Pola mingguan</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Pengeluaran bebas 7 hari</h3>
        </div>
        <div className="text-right">
          <p className="font-tabular text-sm font-extrabold text-white">{formatRupiah(total)}</p>
          <p className="mt-0.5 text-[9px] font-medium text-ink-500">dari {formatRupiah(weeklyBudget)}</p>
        </div>
      </div>

      <div className="mt-6 flex flex-1 items-end justify-between gap-2">
        {days.map((day, index) => {
          const height = day.amount ? Math.max(12, (day.amount / max) * 100) : 4
          const isToday = index === todayIndex
          const overDay = day.amount > weeklyBudget / 4
          return (
            <div key={day.label} className="group flex min-w-0 flex-1 flex-col items-center gap-2">
              <div className="relative flex h-[110px] w-full items-end justify-center">
                <div
                  className={`relative w-full max-w-[24px] rounded-lg transition-all duration-500 ${
                    day.amount
                      ? overDay
                        ? 'bg-gradient-to-t from-coral-dark to-coral'
                        : isToday
                          ? 'bg-gradient-to-t from-emerald-dark to-emerald-soft'
                          : 'bg-gradient-to-t from-emerald-dark/70 to-emerald/70'
                      : 'bg-white/[0.06]'
                  }`}
                  style={{ height: `${height}%` }}
                >
                  {isToday && <span className="absolute -top-1 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,.7)]" />}
                </div>
                {day.amount > 0 && (
                  <div className="pointer-events-none absolute -top-7 rounded-md border border-white/10 bg-[#0B1220] px-1.5 py-1 text-[8px] font-bold text-white opacity-0 shadow-xl transition group-hover:opacity-100">
                    {formatRupiah(day.amount)}
                  </div>
                )}
              </div>
              <span
                className={`text-[9px] font-bold ${
                  isToday ? 'text-emerald-soft' : 'text-ink-500'
                }`}
              >
                {day.label}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-white/[0.055] pt-3.5">
        <div className="flex items-center gap-2">
          <span className="grid h-6 w-6 place-items-center rounded-lg bg-emerald/10 text-emerald">
            <Flame className="h-3 w-3" />
          </span>
          <p className="text-[9.5px] font-medium text-ink-400">
            {total === 0 ? 'Belum ada pengeluaran minggu ini.' : 'Tetap di bawah garis aman, ya.'}
          </p>
        </div>
        <span className="text-[9px] font-semibold text-ink-500">Senin—Minggu</span>
      </div>
    </section>
  )
}

function RecentTransactions({ transactions, onNavigate, onEdit }) {
  const recent = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 4)

  return (
    <section className="card p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="eyebrow">Aktivitas terakhir</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Riwayat transaksi</h3>
        </div>
        <button
          type="button"
          onClick={onNavigate}
          className="flex items-center gap-1 text-[10px] font-bold text-emerald-soft transition hover:text-white"
        >
          Lihat semua
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={ReceiptText}
            title="Belum ada transaksi"
            description="Pengeluaran pertamamu akan muncul di sini. Mulai dari yang kecil saja."
            compact
          />
        </div>
      ) : (
        <div className="mt-2 divide-y divide-white/[0.045]">
          {recent.map((transaction) => {
            const isSaving = transaction.type === 'savings'
            const isTransfer = transaction.type === 'transfer'
            const meta =
              EXPENSE_META[transaction.category] ||
              EXPENSE_META[transaction.category] ||
              EXPENSE_META.Wishlist
            const Icon = meta?.icon || ReceiptText
            return (
              <div key={transaction.id} className="flex items-center gap-3 py-3">
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.05]"
                  style={{ backgroundColor: meta?.bg, color: meta?.color }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] font-bold text-ink-100">{transaction.title}</p>
                  <p className="mt-0.5 text-[9.5px] font-medium text-ink-500">
                    {isTransfer
                      ? `${transaction.walletName} → ${transaction.toWalletName}`
                      : transaction.category}
                    {!isTransfer && transaction.walletName
                      ? ` · ${transaction.walletName}`
                      : ''}{' '}
                    · {formatShortDate(transaction.date)}, {formatTime(transaction.date)}
                  </p>
                </div>
                <p
                  className={`font-tabular shrink-0 text-[11px] font-extrabold ${
                    isSaving
                      ? 'text-emerald-soft'
                      : isTransfer
                        ? 'text-indigo-soft'
                        : 'text-ink-200'
                  }`}
                >
                  {isSaving ? '+' : isTransfer ? '' : '−'}
                  {formatRupiah(transaction.amount)}
                </p>
                <button
                  type="button"
                  onClick={() => onEdit(transaction)}
                  aria-label={`Edit ${transaction.title}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export function Dashboard({
  state,
  finance,
  wallets,
  paydayWalletId,
  onLogExpense,
  onToggleBill,
  onOpenBonus,
  onEditPayday,
  onPaydayIncome,
  onTransfer,
  onEditTransaction,
  onNavigate,
}) {
  const split = useMemo(
    () => getSplit(state.allowance, state.plan),
    [state.allowance, state.plan],
  )
  const weekTransactions = useMemo(
    () =>
      state.transactions.filter(
        (transaction) =>
          transaction.type === 'expense' &&
          new Date(transaction.date).getTime() >=
            Math.max(finance.weekInfo.start.getTime(), state.cycleStartedAt) &&
          !matchEnvelope(finance.envelopeIndex, transaction),
      ),
    [
      state.transactions,
      state.cycleStartedAt,
      finance.weekInfo.start,
      finance.envelopeIndex,
    ],
  )

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-semibold text-ink-400">
            <CalendarDays className="h-3.5 w-3.5 text-emerald" />
            <span>{formatLongDate()}</span>
            <span className="h-1 w-1 rounded-full bg-ink-600" />
            <span className="text-ink-500">Pekan ke-{finance.weekNumber}</span>
          </div>
          <h1 className="mt-2.5 font-display text-[26px] font-bold tracking-[-0.035em] text-white sm:text-[32px]">
            {getGreeting()}, Pejuang Rintis
            <span className="ml-1.5 hidden h-2 w-2 rounded-full bg-emerald shadow-[0_0_12px_rgba(16,185,129,.8)] sm:inline-block" />
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-ink-400 sm:text-[13px]">
            {finance.safeToSpend >= 0
              ? 'Jatah bebasmu masih aman. Lanjutkan pelan-pelan.'
              : 'Jatahmu sudah lewat. Tarik napas, evaluasi, dan mulai lagi besok.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEditPayday}
            className="btn-secondary h-10 px-3.5 text-[11px]"
          >
            <Settings2 className="h-3.5 w-3.5" />
            Atur Uang Saku
          </button>
          <button
            type="button"
            onClick={onOpenBonus}
            className="btn-primary h-10 px-3.5 text-[11px]"
          >
            <Plus className="h-3.5 w-3.5" />
            Bonus ke Path
          </button>
        </div>
      </div>

      <WalletStrip
        wallets={wallets}
        paydayWalletId={paydayWalletId}
        onPaydayIncome={onPaydayIncome}
        onEditPayday={onEditPayday}
        onTransfer={onTransfer}
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <SafeToSpendCard
            finance={finance}
            split={split}
            onViewWeek={() => onNavigate('history')}
          />
        </div>
        <div className="xl:col-span-4">
          <LevelMiniCard savings={state.savings} onNavigate={() => onNavigate('path')} />
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <QuickLogCard
            onLog={onLogExpense}
            safeToSpend={finance.safeToSpend}
            envelopes={finance.cycleEnvelopes}
            wallets={wallets}
            paydayWalletId={paydayWalletId}
          />
        </div>
        <div className="space-y-4 xl:col-span-5">
          <PlanCard split={split} onEditPayday={onEditPayday} />
          <FixedBillsMini
            bills={state.plan.fixedBills}
            fixedBills={state.fixedBills}
            envelopes={finance.cycleEnvelopes}
            onToggle={onToggleBill}
            onNavigate={() => onNavigate('history')}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <RecentTransactions
            transactions={state.transactions}
            onNavigate={() => onNavigate('history')}
            onEdit={onEditTransaction}
          />
        </div>
        <div className="xl:col-span-5">
          <WeeklyChart
            transactions={weekTransactions}
            weekInfo={finance.weekInfo}
            weeklyBudget={finance.weeklyBudget}
          />
        </div>
      </div>

      <div className="mt-4 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo/15 bg-indigo/[0.045] px-4 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo/10 text-indigo-soft">
            <Gift className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[11px] font-bold text-ink-100">Sedang memikirkan sesuatu untuk dibeli?</p>
            <p className="mt-0.5 text-[9.5px] text-ink-500">
              Taruh di Wishlist. Beri waktu 48 jam sebelum memutuskan.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('wishlist')}
          className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-soft transition hover:text-white"
        >
          Buka Wishlist <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}
