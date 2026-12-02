import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowRight,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronRight,
  Coins,
  Landmark,
  LockKeyhole,
  PiggyBank,
  Plus,
  ReceiptText,
  Repeat,
  ShieldCheck,
  Sparkles,
  Target,
  Trash2,
  Wallet,
  WalletCards,
  X,
} from 'lucide-react'
import {
  BILL_ICONS,
  BILL_TIMINGS,
  BILL_TINTS,
  DEFAULT_ALLOWANCE,
  DEFAULT_DAY_WEEKDAYS,
  MIN_ALLOWANCE,
  POCKET_COLORS,
  WALLET_COLORS,
  WALLET_TYPES,
  WEEKDAY_LABELS,
  buildMonthCalendar,
  countActiveDays,
  formatNumber,
  formatRupiah,
  getBillIcon,
  getDailyShare,
  getSplit,
  getWalletIcon,
  getWalletTotal,
  isDayActive,
  normalizePlan,
  normalizeWallets,
  uid,
} from '../lib/data'
import { CurrencyInput, Logo } from './ui'

const PRESETS = [1_000_000, 1_200_000, 1_500_000, 2_000_000]
const MAX_BILLS = 12
const MAX_POCKETS = 6
const MAX_WALLETS = 8

const TINT_CLASS = {
  emerald: 'border-emerald/20 bg-emerald/10 text-emerald-soft',
  indigo: 'border-indigo/20 bg-indigo/10 text-indigo-soft',
  gold: 'border-gold/20 bg-gold/10 text-gold-soft',
  coral: 'border-coral/20 bg-coral/10 text-coral-soft',
}

function TimingToggle({ value, onChange, label }) {
  return (
    <div
      role="group"
      aria-label={`Waktu keluar ${label}`}
      className="flex shrink-0 rounded-lg border border-white/[0.07] bg-[#0E1626] p-0.5"
    >
      {BILL_TIMINGS.map((option) => {
        const active = option.key === value
        const weekly = option.key === 'weekly'
        return (
          <button
            key={option.key}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.key)}
            title={option.caption}
            className={`flex items-center gap-1 rounded-[6px] px-1.5 py-1 text-[8.5px] font-bold transition ${
              active
                ? weekly
                  ? 'bg-gold/15 text-gold-soft'
                  : 'bg-indigo/20 text-indigo-soft'
                : 'text-ink-500 hover:text-ink-200'
            }`}
          >
            {weekly ? (
              <Repeat className="h-2.5 w-2.5" />
            ) : (
              <CalendarClock className="h-2.5 w-2.5" />
            )}
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

const fallbackName = (item, index, prefix) => {
  const example = String(item.placeholder || '')
    .replace(/^mis\.\s*/i, '')
    .trim()
  return example || `${prefix} ${index + 1}`
}

function DayAllocation({ item, amount, onPatch }) {
  const [open, setOpen] = useState(false)
  const calendar = useMemo(() => buildMonthCalendar(new Date()), [])
  const weekdays = item.dayWeekdays || DEFAULT_DAY_WEEKDAYS
  const offDates = item.dayOffDates || []
  const count = countActiveDays(calendar, weekdays, offDates)
  const daily = getDailyShare(amount, count)
  const today = new Date()
  const todayCell =
    today.getFullYear() === calendar.year && today.getMonth() === calendar.month
      ? calendar.cells.find((cell) => cell && cell.day === today.getDate())
      : null

  const toggleWeekday = (weekday) => {
    const next = weekdays.includes(weekday)
      ? weekdays.filter((day) => day !== weekday)
      : [...weekdays, weekday]
    onPatch({ dayWeekdays: next })
  }

  const toggleDate = (cell) => {
    if (!cell || !weekdays.includes(cell.weekday)) return
    const isOff = offDates.includes(cell.key)
    onPatch({
      dayOffDates: isOff
        ? offDates.filter((key) => key !== cell.key)
        : [...offDates, cell.key],
    })
  }

  return (
    <div className="mt-2 rounded-xl border border-emerald/12 bg-emerald/[0.035] px-2.5 py-2">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-pressed={Boolean(item.dayMode)}
          onClick={() => onPatch({ dayMode: !item.dayMode })}
          className={`flex items-center gap-1 rounded-[6px] border px-1.5 py-1 text-[8.5px] font-bold transition ${
            item.dayMode
              ? 'border-emerald/30 bg-emerald/15 text-emerald-soft'
              : 'border-white/[0.06] bg-white/[0.02] text-ink-500 hover:text-ink-200'
          }`}
        >
          <CalendarDays className="h-2.5 w-2.5" />
          Bagi per hari
        </button>
        {item.dayMode && (
          <>
            <span className="font-tabular text-[8.5px] font-semibold text-ink-500">
              {count > 0
                ? amount > 0
                  ? `${count} hari · ${formatRupiah(daily)}/hari`
                  : `${count} hari sekolah`
                : 'Belum ada hari aktif'}
            </span>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="ml-auto text-[8.5px] font-bold text-emerald-soft transition hover:text-white"
            >
              {open ? 'Tutup kalender' : 'Atur kalender'}
            </button>
          </>
        )}
      </div>

      {item.dayMode && open && (
        <div className="mt-2 border-t border-emerald/10 pt-2">
          <div className="flex flex-wrap gap-1">
            {WEEKDAY_LABELS.map((day) => {
              const active = weekdays.includes(day.value)
              return (
                <button
                  key={day.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleWeekday(day.value)}
                  className={`rounded-md border px-1.5 py-1 text-[8px] font-bold transition ${
                    active
                      ? 'border-emerald/30 bg-emerald/12 text-emerald-soft'
                      : 'border-white/[0.06] bg-white/[0.02] text-ink-500 hover:text-ink-200'
                  }`}
                >
                  {day.short}
                </button>
              )
            })}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1">
            {WEEKDAY_LABELS.map((day) => (
              <span
                key={`head-${day.value}`}
                className="text-center text-[7px] font-bold uppercase tracking-wide text-ink-600"
              >
                {day.short}
              </span>
            ))}
            {calendar.cells.map((cell, index) => {
              if (!cell) return <span key={`blank-${index}`} />
              const inPattern = weekdays.includes(cell.weekday)
              const active = isDayActive(cell, weekdays, offDates)
              const isToday = todayCell?.key === cell.key
              return (
                <button
                  key={cell.key}
                  type="button"
                  disabled={!inPattern}
                  onClick={() => toggleDate(cell)}
                  aria-pressed={active}
                  title={
                    inPattern
                      ? active
                        ? 'Klik untuk tandai libur'
                        : 'Klik untuk aktifkan lagi'
                      : 'Hari ini tidak masuk pola mingguan'
                  }
                  className={`font-tabular h-6 w-full rounded-[5px] border text-[8.5px] font-bold transition ${
                    active
                      ? 'border-emerald/25 bg-emerald/12 text-emerald-soft'
                      : inPattern
                        ? 'border-coral/20 bg-coral/[0.06] text-coral-soft/80'
                        : 'border-white/[0.03] bg-white/[0.01] text-ink-600'
                  } ${isToday ? 'ring-1 ring-white/30' : ''}`}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          <p className="mt-2 text-[8px] leading-relaxed text-ink-500">
            <span className="font-bold text-ink-300">{calendar.label}</span> · {count} hari
            aktif. Klik tanggal untuk menandai libur, klik lagi untuk mengaktifkan.
          </p>
        </div>
      )}
    </div>
  )
}

function MiniAmount({ value, onChange, ariaLabel }) {
  return (
    <div className="relative">
      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-ink-500">
        Rp
      </span>
      <input
        type="text"
        inputMode="numeric"
        value={value ? formatNumber(value) : ''}
        onChange={(event) => {
          const digits = event.target.value.replace(/\D/g, '').slice(0, 9)
          onChange(digits ? Number(digits) : 0)
        }}
        placeholder="0"
        aria-label={ariaLabel}
        className="font-tabular h-8 w-full rounded-lg border border-white/[0.07] bg-[#0E1626] pl-7 pr-2 text-right text-[11px] font-bold text-white outline-none transition placeholder:text-ink-600 focus:border-emerald/40"
      />
    </div>
  )
}

export function PaydayPlanner({
  mode = 'onboarding',
  initialAllowance = DEFAULT_ALLOWANCE,
  initialPlan,
  initialWallets,
  initialPaydayWalletId,
  onConfirm,
  onClose,
  isOpen = true,
}) {
  const [amount, setAmount] = useState(initialAllowance)
  const [draft, setDraft] = useState(() => normalizePlan(initialPlan))
  const [wallets, setWallets] = useState(() => normalizeWallets(initialWallets))
  const [paydayWalletId, setPaydayWalletId] = useState(() => {
    const list = normalizeWallets(initialWallets)
    return list.some((wallet) => wallet.id === initialPaydayWalletId)
      ? initialPaydayWalletId
      : list[0].id
  })
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isOpen) return
    const nextWallets = normalizeWallets(initialWallets)
    setAmount(initialAllowance || DEFAULT_ALLOWANCE)
    setDraft(normalizePlan(initialPlan))
    setWallets(nextWallets)
    setPaydayWalletId(
      nextWallets.some((wallet) => wallet.id === initialPaydayWalletId)
        ? initialPaydayWalletId
        : nextWallets[0].id,
    )
    setError('')
  }, [isOpen, initialAllowance, initialPlan, initialWallets, initialPaydayWalletId])

  if (!isOpen) return null

  const split = getSplit(amount, draft)
  const isReset = mode === 'reset'
  const remaining = amount - split.allocated
  const overAllocated = split.allocated > amount
  const valid = amount >= MIN_ALLOWANCE && !overAllocated
  const savedPercent = amount ? Math.round((split.savings / amount) * 100) : 0

  const pct = (value) => (amount ? Math.min(100, (value / amount) * 100) : 0)

  const setSavings = (value) => {
    setDraft((previous) => ({
      ...previous,
      savingsPercent: Math.min(60, Math.max(0, Number(value) || 0)),
    }))
    setError('')
  }

  const updateBill = (id, patch) => {
    setDraft((previous) => ({
      ...previous,
      fixedBills: previous.fixedBills.map((bill) =>
        bill.id === id ? { ...bill, ...patch } : bill,
      ),
    }))
    setError('')
  }

  const addBill = () => {
    setDraft((previous) => {
      if (previous.fixedBills.length >= MAX_BILLS) return previous
      const index = previous.fixedBills.length
      return {
        ...previous,
        fixedBills: [
          ...previous.fixedBills,
          {
            id: uid(),
            name: '',
            amount: 0,
            iconKey: BILL_ICONS[index % BILL_ICONS.length].key,
            tint: BILL_TINTS[index % BILL_TINTS.length],
            note: 'Pos buatanmu',
            timing: 'upfront',
            dayMode: false,
            dayWeekdays: [...DEFAULT_DAY_WEEKDAYS],
            dayOffDates: [],
          },
        ],
      }
    })
    setError('')
  }

  const removeBill = (id) => {
    setDraft((previous) => ({
      ...previous,
      fixedBills: previous.fixedBills.filter((bill) => bill.id !== id),
    }))
    setError('')
  }

  const updatePocket = (id, patch) => {
    setDraft((previous) => ({
      ...previous,
      pockets: previous.pockets.map((pocket) =>
        pocket.id === id ? { ...pocket, ...patch } : pocket,
      ),
    }))
    setError('')
  }

  const addPocket = () => {
    setDraft((previous) => {
      if (previous.pockets.length >= MAX_POCKETS) return previous
      const index = previous.pockets.length
      return {
        ...previous,
        pockets: [
          ...previous.pockets,
          {
            id: uid(),
            name: '',
            amount: 0,
            color: POCKET_COLORS[index % POCKET_COLORS.length],
            timing: 'upfront',
            dayMode: false,
            dayWeekdays: [...DEFAULT_DAY_WEEKDAYS],
            dayOffDates: [],
          },
        ],
      }
    })
    setError('')
  }

  const removePocket = (id) => {
    setDraft((previous) => ({
      ...previous,
      pockets: previous.pockets.filter((pocket) => pocket.id !== id),
    }))
    setError('')
  }

  const setWeeks = (weeks) => {
    setDraft((previous) => ({ ...previous, weeksPerMonth: weeks }))
    setError('')
  }

  const updateWallet = (id, patch) => {
    setWallets((previous) =>
      previous.map((wallet) => (wallet.id === id ? { ...wallet, ...patch } : wallet)),
    )
    setError('')
  }

  const addWallet = () => {
    if (wallets.length >= MAX_WALLETS) return
    const index = wallets.length
    const wallet = {
      id: uid(),
      name: '',
      type: 'bank',
      color: WALLET_COLORS[index % WALLET_COLORS.length],
      balance: 0,
    }
    setWallets((previous) => [...previous, wallet])
    setError('')
  }

  const removeWallet = (id) => {
    if (wallets.length <= 1) return
    const next = wallets.filter((wallet) => wallet.id !== id)
    setWallets(next)
    if (paydayWalletId === id) setPaydayWalletId(next[0].id)
    setError('')
  }

  const walletTotal = getWalletTotal(wallets)
  const netIncome = Math.max(0, amount - split.savings)
  const targetWallet =
    wallets.find((wallet) => wallet.id === paydayWalletId) || wallets[0]
  const walletAfterIncome = walletTotal + (isReset ? 0 : netIncome)

  const submit = (event) => {
    event.preventDefault()
    if (amount < MIN_ALLOWANCE) {
      setError(`Minimal ${formatRupiah(MIN_ALLOWANCE)} untuk mulai menabung.`)
      return
    }
    if (overAllocated) {
      setError(
        `Alokasi melebihi uang saku sebesar ${formatRupiah(
          split.allocated - amount,
        )}. Kurangi nominal atau tabungan.`,
      )
      return
    }
    const cleanPlan = {
      ...draft,
      fixedBills: draft.fixedBills.map((bill, index) => {
        const amount = Math.max(0, bill.amount)
        const name = bill.name.trim()
        return {
          ...bill,
          name: name || (amount > 0 ? fallbackName(bill, index, 'Pengeluaran') : ''),
          amount,
        }
      }),
      pockets: draft.pockets.map((pocket, index) => {
        const amount = Math.max(0, pocket.amount)
        const name = pocket.name.trim()
        return {
          ...pocket,
          name: name || (amount > 0 ? fallbackName(pocket, index, 'Pos') : ''),
          amount,
        }
      }),
    }
    const cleanWallets = normalizeWallets(wallets)
    const targetId = cleanWallets.some((wallet) => wallet.id === paydayWalletId)
      ? paydayWalletId
      : cleanWallets[0].id
    onConfirm({
      amount,
      plan: cleanPlan,
      wallets: cleanWallets,
      paydayWalletId: targetId,
    })
  }

  return createPortal(
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#070A12]/97">
      <div className="pointer-events-none fixed inset-0 grid-noise opacity-60" />
      <div className="pointer-events-none fixed -left-32 top-0 h-[500px] w-[500px] rounded-full bg-emerald/[0.08] blur-[120px]" />
      <div className="pointer-events-none fixed -right-40 top-1/3 h-[520px] w-[520px] rounded-full bg-indigo/[0.1] blur-[130px]" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1140px] flex-col px-4 py-6 sm:px-8 sm:py-9 lg:justify-center">
        {isReset && (
          <button
            type="button"
            onClick={onClose}
            className="absolute right-4 top-5 z-10 grid h-10 w-10 place-items-center rounded-full border border-white/[0.08] bg-white/[0.04] text-ink-400 transition hover:bg-white/10 hover:text-white sm:right-8"
            aria-label="Tutup pengaturan uang saku"
          >
            <X className="h-4 w-4" />
          </button>
        )}

        <div className="grid items-start gap-5 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
          {/* Story panel */}
          <section className="flex flex-col justify-between rounded-[28px] border border-white/[0.06] bg-gradient-to-br from-[#121B2E]/90 via-[#0E1626]/80 to-[#111528]/90 p-5 sm:p-8 lg:sticky lg:top-8 lg:p-9">
            <div>
              <Logo />
              <div className="mt-5 sm:mt-14">
                <span className="chip border-emerald/20 bg-emerald/[0.08] text-emerald-soft">
                  <Sparkles className="h-3 w-3" />
                  PAYDAY SPLITTER
                </span>
                <h1 className="mt-3.5 max-w-md font-display text-[30px] font-bold leading-[1.04] tracking-[-0.04em] text-white sm:mt-5 sm:text-[42px]">
                  Uang sakumu,
                  <br />
                  punya <span className="text-emerald">arah.</span>
                </h1>
                <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-ink-400 sm:mt-4 sm:text-sm">
                  Bukan tentang menahan diri dari semua hal. Ini soal membuat setiap rupiah
                  punya tugasnya sendiri.
                </p>
              </div>

              <div className="mt-8 hidden space-y-4 sm:mt-10 sm:block">
                {[
                  {
                    icon: PiggyBank,
                    title: 'Amankan tabungan lebih dulu',
                    text: 'Persentase tabungan bisa kamu atur sendiri.',
                  },
                  {
                    icon: ReceiptText,
                    title: 'Bereskan yang pasti',
                    text: 'Pilih tiap pos keluar di hari pertama atau dibagi mingguan.',
                  },
                  {
                    icon: WalletCards,
                    title: 'Baru bebas bersenang-senang',
                    text: 'Pos mingguan dipotong otomatis, sisanya jadi jatah bebas.',
                  },
                ].map((item, index) => {
                  const Icon = item.icon
                  return (
                    <div key={item.title} className="flex items-start gap-3.5">
                      <div className="relative grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.075] bg-white/[0.035] text-emerald-soft">
                        <Icon className="h-4 w-4" />
                        <span className="absolute -right-1 -top-1 grid h-3.5 w-3.5 place-items-center rounded-full bg-emerald text-[7px] font-extrabold text-[#04150f]">
                          {index + 1}
                        </span>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-ink-100">{item.title}</p>
                        <p className="mt-1 text-[11px] leading-relaxed text-ink-500">{item.text}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="mt-6 hidden items-center gap-2 border-t border-white/[0.06] pt-4 text-[10px] font-medium text-ink-500 sm:flex">
              <LockKeyhole className="h-3 w-3 text-emerald" />
              Data hanya tersimpan di perangkatmu. Tanpa akun, tanpa cloud.
            </div>
          </section>

          {/* Planner panel */}
          <section className="rounded-[28px] border border-white/[0.08] bg-[#111827]/95 p-5 shadow-[0_30px_90px_-30px_rgba(0,0,0,.9)] sm:p-7">
            <form onSubmit={submit}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow">{isReset ? 'Atur ulang rencana' : 'Rencana pertamamu'}</p>
                  <h2 className="mt-2 font-display text-[24px] font-bold tracking-tight text-white sm:text-[27px]">
                    {isReset ? 'Sesuaikan uang sakumu' : 'Mulai dari uang sakumu'}
                  </h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-400">
                    {isReset
                      ? 'Semua pos dan saldo wallet bisa diubah. Sesuaikan dengan kebutuhanmu.'
                      : 'Pos contoh sudah disiapkan dengan nama dan nominal kosong. Lengkapi saldo wallet dan hari sekolahmu.'}
                  </p>
                </div>
                <div className="hidden h-11 w-11 shrink-0 place-items-center rounded-2xl border border-emerald/20 bg-emerald/10 text-emerald-soft sm:grid">
                  <Target className="h-5 w-5" />
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="allowance" className="mb-2 flex items-center justify-between text-[11px] font-bold text-ink-300">
                  <span>Uang saku bulanan</span>
                  <span className="font-tabular text-[10px] font-semibold text-ink-500">
                    {savedPercent}% ke tabungan
                  </span>
                </label>
                <CurrencyInput
                  id="allowance"
                  value={amount}
                  onChange={(value) => {
                    setAmount(value)
                    setError('')
                  }}
                  ariaLabel="Uang saku bulanan"
                  placeholder="1.200.000"
                  autoFocus={isReset}
                />
                <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setAmount(preset)
                        setError('')
                      }}
                      className={`font-tabular rounded-lg border px-2.5 py-1.5 text-[10px] font-bold transition ${
                        amount === preset
                          ? 'border-emerald/30 bg-emerald/10 text-emerald-soft'
                          : 'border-white/[0.07] bg-white/[0.025] text-ink-400 hover:border-white/15 hover:text-white'
                      }`}
                    >
                      {formatRupiah(preset)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wallets */}
              <div className="mt-5 rounded-2xl border border-gold/15 bg-gold/[0.035] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/12 text-gold-soft">
                      <Wallet className="h-[18px] w-[18px]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white">Uang kamu sekarang</p>
                      <p className="mt-0.5 text-[10px] text-ink-500">
                        {isReset
                          ? 'Saldo riil tiap wallet, bisa kamu koreksi.'
                          : 'Sisa saldo sebelum uang saku masuk.'}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-tabular text-sm font-extrabold text-gold-soft">
                      {formatRupiah(walletTotal)}
                    </p>
                    <p className="text-[9px] font-semibold text-ink-500">{wallets.length} wallet</p>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  {wallets.map((wallet) => {
                    const Icon = getWalletIcon(wallet.type)
                    return (
                      <div
                        key={wallet.id}
                        className="rounded-xl border border-white/[0.055] bg-[#0B1220]/55 p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                            style={{
                              backgroundColor: `${wallet.color}1F`,
                              color: wallet.color,
                            }}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <input
                            type="text"
                            value={wallet.name}
                            maxLength={24}
                            onChange={(event) =>
                              updateWallet(wallet.id, { name: event.target.value })
                            }
                            placeholder="Nama wallet, mis. BCA"
                            aria-label="Nama wallet"
                            className="min-w-0 flex-1 bg-transparent text-[11px] font-bold text-white outline-none placeholder:font-medium placeholder:text-ink-600"
                          />
                          <button
                            type="button"
                            onClick={() => removeWallet(wallet.id)}
                            disabled={wallets.length <= 1}
                            aria-label={`Hapus ${wallet.name || 'wallet'}`}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-coral/10 hover:text-coral-soft disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex items-center gap-2">
                          <select
                            value={wallet.type}
                            onChange={(event) =>
                              updateWallet(wallet.id, { type: event.target.value })
                            }
                            aria-label={`Jenis ${wallet.name || 'wallet'}`}
                            className="h-8 rounded-lg border border-white/[0.07] bg-[#0E1626] px-2 text-[9.5px] font-bold text-ink-300 outline-none transition focus:border-emerald/40"
                          >
                            {WALLET_TYPES.map((option) => (
                              <option key={option.key} value={option.key}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                          <span className="ml-auto text-[8px] font-semibold uppercase tracking-wide text-ink-500">
                            Saldo
                          </span>
                          <div className="w-[104px]">
                            <MiniAmount
                              value={wallet.balance}
                              onChange={(value) =>
                                updateWallet(wallet.id, { balance: value })
                              }
                              ariaLabel={`Saldo ${wallet.name || 'wallet'}`}
                            />
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>

                <button
                  type="button"
                  onClick={addWallet}
                  disabled={wallets.length >= MAX_WALLETS}
                  className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-gold/25 bg-gold/[0.03] py-2 text-[10px] font-bold text-gold-soft transition hover:border-gold/40 hover:bg-gold/[0.06] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah wallet
                </button>

                <div className="mt-2.5 border-t border-gold/10 pt-2.5">
                  <p className="mb-1.5 text-[9px] font-semibold text-ink-500">
                    Uang saku masuk ke
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {wallets.map((wallet) => {
                      const active = (targetWallet?.id || '') === wallet.id
                      return (
                        <button
                          key={wallet.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setPaydayWalletId(wallet.id)}
                          className={`rounded-lg border px-2 py-1 text-[9px] font-bold transition ${
                            active
                              ? 'border-emerald/30 bg-emerald/12 text-emerald-soft'
                              : 'border-white/[0.06] bg-white/[0.02] text-ink-500 hover:text-ink-200'
                          }`}
                        >
                          {wallet.name || 'Wallet'}
                        </button>
                      )
                    })}
                  </div>

                  {isReset ? (
                    <p className="mt-2 text-[8.5px] leading-relaxed text-ink-500">
                      Saldo tidak ditambah otomatis saat menyimpan. Gunakan tombol
                      <span className="font-bold text-ink-300"> Uang saku masuk </span>
                      di Dashboard saat uang sakumu turun.
                    </p>
                  ) : (
                    <>
                      <p className="mt-2 text-[8.5px] leading-relaxed text-ink-500">
                        Setelah aktif,{' '}
                        <span className="font-bold text-gold-soft">
                          {formatRupiah(netIncome)}
                        </span>{' '}
                        masuk {targetWallet?.name || 'wallet'} (setelah{' '}
                        {formatRupiah(split.savings)} ke Path).
                      </p>
                      <div className="mt-1 flex items-center justify-between text-[9px] font-semibold">
                        <span className="text-ink-500">Total setelah uang saku masuk</span>
                        <span className="font-tabular text-gold-soft">
                          {formatRupiah(walletAfterIncome)}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              <div className="mt-5 space-y-2.5 sm:mt-6">
                {/* Savings */}
                <div className="rounded-2xl border border-emerald/15 bg-emerald/[0.045] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald/12 text-emerald-soft">
                        <PiggyBank className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Tabungan Path</p>
                        <p className="mt-0.5 text-[10px] text-ink-500">Persentase bisa kamu atur</p>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-tabular text-sm font-extrabold text-emerald-soft">
                        {formatRupiah(split.savings)}
                      </p>
                      <p className="font-tabular text-[9px] font-semibold text-ink-500">
                        {draft.savingsPercent}% / bulan
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="60"
                      step="1"
                      value={draft.savingsPercent}
                      onChange={(event) => setSavings(event.target.value)}
                      aria-label="Persentase tabungan"
                    />
                    <span className="font-tabular w-9 shrink-0 text-right text-[11px] font-extrabold text-emerald-soft">
                      {draft.savingsPercent}%
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[10, 20, 25, 30, 40].map((percent) => (
                      <button
                        key={percent}
                        type="button"
                        onClick={() => setSavings(percent)}
                        className={`font-tabular rounded-md border px-2 py-1 text-[9px] font-bold transition ${
                          draft.savingsPercent === percent
                            ? 'border-emerald/30 bg-emerald/10 text-emerald-soft'
                            : 'border-white/[0.06] bg-white/[0.02] text-ink-500 hover:text-white'
                        }`}
                      >
                        {percent}%
                      </button>
                    ))}
                    <span className="ml-auto self-center text-[8.5px] font-medium text-ink-600">
                      {formatRupiah(split.savings)} / bulan
                    </span>
                  </div>
                </div>

                {/* Fixed bills */}
                <div className="rounded-2xl border border-indigo/15 bg-indigo/[0.04] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo/12 text-indigo-soft">
                        <ReceiptText className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Pengeluaran Pasti</p>
                        <p className="mt-0.5 text-[10px] text-ink-500">
                          {split.fixedTotal > 0
                            ? `${draft.fixedBills.length} pos · pilih waktu keluarnya`
                            : `${draft.fixedBills.length} pos contoh · isi nama & nominal`}
                        </p>
                      </div>
                    </div>
                    <p className="font-tabular shrink-0 text-sm font-extrabold text-indigo-soft">
                      {formatRupiah(split.fixedTotal)}
                    </p>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[8.5px] font-semibold text-ink-500">
                    <span className="flex items-center gap-1">
                      <CalendarClock className="h-2.5 w-2.5 text-indigo-soft" />
                      Hari 1: dipotong di awal bulan
                    </span>
                    <span className="flex items-center gap-1">
                      <Repeat className="h-2.5 w-2.5 text-gold-soft" />
                      Mingguan: dibagi ke tiap minggu
                    </span>
                  </div>
                  <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-indigo/10 bg-indigo/[0.05] px-2 py-1.5 text-[8.5px] leading-relaxed text-ink-500">
                    <ShieldCheck className="mt-0.5 h-2.5 w-2.5 shrink-0 text-indigo-soft" />
                    <span>
                      Nominal tiap pos menjadi <span className="font-bold text-ink-300">saldo kategori</span>.
                      Belanja di kategori itu memotong saldonya sendiri, bukan jatah bebas.
                    </span>
                  </p>

                  <div className="mt-3 space-y-2">
                    {draft.fixedBills.length === 0 && (
                      <p className="rounded-xl border border-dashed border-white/[0.08] px-3 py-3 text-center text-[10px] text-ink-500">
                        Belum ada tagihan pasti. Tambahkan satu di bawah.
                      </p>
                    )}
                    {draft.fixedBills.map((bill) => {
                      const Icon = getBillIcon(bill.iconKey)
                      return (
                        <div
                          key={bill.id}
                          className="rounded-xl border border-white/[0.055] bg-[#0B1220]/55 p-2.5"
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${
                                TINT_CLASS[bill.tint] || TINT_CLASS.indigo
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5" />
                            </span>
                            <input
                              type="text"
                              value={bill.name}
                              maxLength={40}
                              onChange={(event) => updateBill(bill.id, { name: event.target.value })}
                              placeholder={bill.placeholder || 'Nama pos, mis. Kos'}
                              aria-label="Nama pengeluaran pasti"
                              className="min-w-0 flex-1 bg-transparent text-[11px] font-bold text-white outline-none placeholder:font-medium placeholder:text-ink-600"
                            />
                            <button
                              type="button"
                              onClick={() => removeBill(bill.id)}
                              aria-label={`Hapus ${bill.name || 'pengeluaran'}`}
                              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-coral/10 hover:text-coral-soft"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <TimingToggle
                              value={bill.timing}
                              onChange={(timing) => updateBill(bill.id, { timing })}
                              label={bill.name || 'pengeluaran'}
                            />
                            <div className="ml-auto w-[104px]">
                              <MiniAmount
                                value={bill.amount}
                                onChange={(value) => updateBill(bill.id, { amount: value })}
                                ariaLabel={`Nominal ${bill.name || 'pengeluaran'}`}
                              />
                            </div>
                          </div>
                          <DayAllocation
                            item={bill}
                            amount={bill.amount}
                            onPatch={(patch) => updateBill(bill.id, patch)}
                          />
                        </div>
                      )
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={addBill}
                    disabled={draft.fixedBills.length >= MAX_BILLS}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-indigo/25 bg-indigo/[0.035] py-2 text-[10px] font-bold text-indigo-soft transition hover:border-indigo/40 hover:bg-indigo/[0.07] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah pengeluaran
                  </button>
                </div>

                {/* Extra positions */}
                <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.05] text-ink-300">
                        <Coins className="h-[18px] w-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white">Pos Tambahan</p>
                        <p className="mt-0.5 text-[10px] text-ink-500">
                          Di luar 3 pos utama
                        </p>
                      </div>
                    </div>
                    <p className="font-tabular shrink-0 text-sm font-extrabold text-ink-200">
                      {formatRupiah(split.pocketTotal)}
                    </p>
                  </div>
                  <p className="mt-2 text-[9px] leading-relaxed text-ink-500">
                    Contoh: dana darurat, investasi, atau tabungan liburan. Pilih juga
                    kapan pos ini keluar.
                  </p>

                  <div className="mt-2.5 space-y-2">
                    {draft.pockets.length === 0 && (
                      <p className="rounded-xl border border-dashed border-white/[0.08] px-3 py-3 text-center text-[10px] text-ink-500">
                        Belum ada pos tambahan.
                      </p>
                    )}
                    {draft.pockets.map((pocket) => (
                      <div
                        key={pocket.id}
                        className="rounded-xl border border-white/[0.055] bg-[#0B1220]/55 p-2.5"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="h-2 w-2 shrink-0 rounded-full"
                            style={{ backgroundColor: pocket.color }}
                          />
                          <input
                            type="text"
                            value={pocket.name}
                            maxLength={40}
                            onChange={(event) =>
                              updatePocket(pocket.id, { name: event.target.value })
                            }
                            placeholder={pocket.placeholder || 'mis. Dana darurat'}
                            aria-label="Nama pos tambahan"
                            className="min-w-0 flex-1 bg-transparent text-[11px] font-bold text-white outline-none placeholder:font-medium placeholder:text-ink-600"
                          />
                          <button
                            type="button"
                            onClick={() => removePocket(pocket.id)}
                            aria-label={`Hapus ${pocket.name || 'pos tambahan'}`}
                            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-ink-500 transition hover:bg-coral/10 hover:text-coral-soft"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <TimingToggle
                            value={pocket.timing}
                            onChange={(timing) => updatePocket(pocket.id, { timing })}
                            label={pocket.name || 'pos tambahan'}
                          />
                          <div className="ml-auto w-[104px]">
                            <MiniAmount
                              value={pocket.amount}
                              onChange={(value) => updatePocket(pocket.id, { amount: value })}
                              ariaLabel={`Nominal ${pocket.name || 'pos tambahan'}`}
                            />
                          </div>
                        </div>
                        <DayAllocation
                          item={pocket}
                          amount={pocket.amount}
                          onPatch={(patch) => updatePocket(pocket.id, patch)}
                        />
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={addPocket}
                    disabled={draft.pockets.length >= MAX_POCKETS}
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-white/15 bg-white/[0.02] py-2 text-[10px] font-bold text-ink-300 transition hover:border-white/25 hover:bg-white/[0.05] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tambah pos baru
                  </button>
                </div>

                {/* Variable budget */}
                <div className="rounded-2xl border border-gold/15 bg-gold/[0.045] p-3.5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/12 text-gold-soft">
                      <WalletCards className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white">Sisa Bebas Bulan Ini</p>
                      <p className="mt-0.5 text-[10px] text-ink-500">
                        Setelah semua pos, dibagi {draft.weeksPerMonth} minggu
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-tabular text-sm font-extrabold text-gold-soft">
                        {formatRupiah(split.variable)}
                      </p>
                      <p className="font-tabular text-[9px] font-semibold text-ink-500">
                        {formatRupiah(split.weekly)} / minggu
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5 border-t border-gold/10 pt-2.5">
                    <span className="mr-1 text-[9px] font-semibold text-ink-500">Bagi ke</span>
                    {[4, 5].map((weeks) => (
                      <button
                        key={weeks}
                        type="button"
                        onClick={() => setWeeks(weeks)}
                        className={`rounded-md border px-2 py-1 text-[9px] font-bold transition ${
                          draft.weeksPerMonth === weeks
                            ? 'border-gold/30 bg-gold/10 text-gold-soft'
                            : 'border-white/[0.06] bg-white/[0.02] text-ink-500 hover:text-white'
                        }`}
                      >
                        {weeks} minggu
                      </button>
                    ))}
                  </div>
                  {split.weeklyPlanned > 0 && (
                    <p className="mt-2 border-t border-gold/10 pt-2 text-[8.5px] leading-relaxed text-ink-500">
                      <span className="font-bold text-gold-soft">
                        {formatRupiah(split.weeklyPlannedPerWeek)} / minggu
                      </span>{' '}
                      dari pos mingguan sudah dipotong otomatis. Jatah mingguanmu{' '}
                      <span className="font-bold text-ink-300">
                        {formatRupiah(split.weeklyAllowance)}
                      </span>
                      .
                    </p>
                  )}
                </div>
              </div>

              {/* Allocation bar */}
              <div className="mt-4">
                <div className="flex h-1.5 gap-1 overflow-hidden rounded-full bg-white/[0.05]">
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
                    style={{ width: `${Math.max(split.variable ? 3 : 0, pct(split.variable))}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center justify-between text-[9px] font-semibold">
                  <span className="text-ink-500">
                    Terpakai {formatRupiah(split.allocated)} dari {formatRupiah(amount)}
                  </span>
                  <span className={remaining < 0 ? 'text-coral-soft' : 'text-emerald-soft'}>
                    {remaining < 0
                      ? `Lewat ${formatRupiah(Math.abs(remaining))}`
                      : `Sisa ${formatRupiah(remaining)}`}
                  </span>
                </div>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-xl border border-indigo/15 bg-indigo/[0.045] px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-indigo-soft">
                    <CalendarClock className="h-3 w-3" />
                    Keluar hari 1
                  </p>
                  <p className="font-tabular mt-1 text-sm font-extrabold text-white">
                    {formatRupiah(split.dayOneCash)}
                  </p>
                  <p className="mt-0.5 text-[8.5px] font-medium leading-relaxed text-ink-500">
                    Tabungan {formatRupiah(split.savings)}
                    {split.itemCounts.upfront > 0
                      ? ` + ${split.itemCounts.upfront} pos langsung`
                      : ' · belum ada pos langsung'}
                  </p>
                </div>
                <div className="rounded-xl border border-gold/15 bg-gold/[0.045] px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-wide text-gold-soft">
                    <Repeat className="h-3 w-3" />
                    Jatah mingguan
                  </p>
                  <p className="font-tabular mt-1 text-sm font-extrabold text-white">
                    {formatRupiah(split.weeklyAllowance)}
                  </p>
                  <p className="mt-0.5 text-[8.5px] font-medium leading-relaxed text-ink-500">
                    {split.itemCounts.weekly > 0
                      ? `Termasuk ${split.itemCounts.weekly} pos mingguan · bebas ${formatRupiah(
                          split.weekly,
                        )}/minggu`
                      : split.itemCounts.upfront > 0
                        ? 'Semua pos dibayar di hari pertama'
                        : 'Belum ada pos yang diisi'}
                  </p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0C1422] px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald" />
                  <span className="text-[10px] font-semibold text-ink-400">
                    Bebas setelah pos mingguan
                  </span>
                </div>
                <span className="font-tabular text-sm font-extrabold text-white">
                  {formatRupiah(split.weekly)}
                  <span className="ml-1 text-[9px] font-semibold text-ink-500">/ minggu</span>
                </span>
              </div>

              {error && (
                <p className="mt-3 rounded-xl border border-coral/20 bg-coral/[0.06] px-3 py-2 text-[10.5px] font-semibold text-coral-soft">
                  {error}
                </p>
              )}

              {!valid && !error && (
                <p className="mt-3 text-[10px] font-medium text-ink-500">
                  {amount < MIN_ALLOWANCE
                    ? `Minimal ${formatRupiah(MIN_ALLOWANCE)} untuk mulai menabung.`
                    : `Alokasi melebihi uang saku sebesar ${formatRupiah(
                        split.allocated - amount,
                      )}. Kurangi nominal atau tabungan.`}
                </p>
              )}

              <button type="submit" disabled={!valid} className="btn-primary mt-4 w-full py-3.5">
                {isReset ? 'Simpan Perubahan' : 'Aktifkan Split Uang Saku'}
                <ArrowRight className="h-4 w-4" />
              </button>

              {isReset ? (
                <>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[9px] font-medium text-ink-500">
                    <ShieldCheck className="h-3 w-3 text-emerald" />
                    Saldo Path & riwayat aman. Status tagihan direset untuk siklus baru.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-2 w-full text-center text-[11px] font-semibold text-ink-500 transition hover:text-ink-200"
                  >
                    Batal, tetap pakai rencana sekarang
                  </button>
                </>
              ) : (
                <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[10px] font-medium text-ink-500">
                  <Check className="h-3 w-3 text-emerald" />
                  Semua pos bisa diubah kapan saja lewat Atur Uang Saku
                  <ChevronRight className="h-3 w-3" />
                </p>
              )}
            </form>
          </section>
        </div>

        <div className="mt-5 hidden items-center justify-center gap-8 text-[9px] font-semibold uppercase tracking-[0.17em] text-ink-600 lg:flex">
          <span className="flex items-center gap-1.5"><Landmark className="h-3 w-3" /> Lokal & privat</span>
          <span className="flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Tanpa biaya</span>
          <span className="flex items-center gap-1.5"><Sparkles className="h-3 w-3" /> Gamified</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
