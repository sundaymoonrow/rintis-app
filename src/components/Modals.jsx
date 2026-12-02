import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  AlertTriangle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  PartyPopper,
  PiggyBank,
  Plus,
  Sparkles,
  Star,
  Trash2,
  Trophy,
  Wallet,
} from 'lucide-react'
import {
  EXPENSE_META,
  LEVELS,
  QUICK_CATEGORIES,
  formatRupiah,
  getLevelOverview,
  getWalletIcon,
  normalizeCategoryName,
} from '../lib/data'
import { CurrencyInput, Modal, ProgressBar } from './ui'

const BONUS_PRESETS = [10_000, 25_000, 50_000, 100_000]

export function BonusModal({ open, onClose, savings, onConfirm }) {
  const [amount, setAmount] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setAmount(0)
      setError('')
    }
  }, [open])

  const overview = useMemo(() => getLevelOverview(savings), [savings])
  const newBalance = savings + amount
  const newOverview = useMemo(() => getLevelOverview(newBalance), [newBalance])
  const willLevelUp = amount > 0 && newOverview.achievedCount > overview.achievedCount
  const target = overview.next

  const submit = (event) => {
    event.preventDefault()
    if (!amount) {
      setError('Isi nominal bonus dulu, ya.')
      return
    }
    onConfirm(amount)
    setAmount(0)
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald-soft">
          <PiggyBank className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Tumbuhkan saldo</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            Tambah Bonus ke Path
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">
            Uang kembalian, hadiah, atau sisa jatah? Amankan di sini.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5">
        <label htmlFor="bonus-amount" className="mb-2 block text-[10px] font-bold text-ink-400">
          Nominal bonus
        </label>
        <CurrencyInput
          id="bonus-amount"
          value={amount}
          onChange={(value) => {
            setAmount(value)
            setError('')
          }}
          ariaLabel="Nominal bonus"
          placeholder="25.000"
          autoFocus
        />

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {BONUS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => {
                setAmount(preset)
                setError('')
              }}
              className={`font-tabular rounded-xl border px-1.5 py-2 text-[9px] font-bold transition ${
                amount === preset
                  ? 'border-emerald/30 bg-emerald/10 text-emerald-soft'
                  : 'border-white/[0.07] bg-white/[0.025] text-ink-400 hover:border-white/15 hover:text-white'
              }`}
            >
              {formatRupiah(preset)}
            </button>
          ))}
        </div>

        {error && <p className="mt-2 text-[10px] font-semibold text-coral-soft">{error}</p>}

        <div className="mt-4 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
          <div className="flex items-center justify-between text-[9px] font-semibold">
            <span className="text-ink-500">Saldo Path sekarang</span>
            <span className="font-tabular text-ink-300">{formatRupiah(savings)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[9px] font-bold text-emerald-soft">Setelah bonus</span>
            <span className="font-tabular text-sm font-extrabold text-white">
              {formatRupiah(newBalance)}
            </span>
          </div>
          {target && (
            <div className="mt-3">
              <div className="mb-1.5 flex items-center justify-between text-[8.5px] font-semibold">
                <span className="text-ink-500">Menuju {target.name}</span>
                <span className="font-tabular text-indigo-soft">
                  {Math.round(Math.min(100, (newBalance / target.target) * 100))}%
                </span>
              </div>
              <ProgressBar
                value={Math.min(100, (newBalance / target.target) * 100)}
                tone="indigo"
                height="h-1.5"
              />
            </div>
          )}
        </div>

        {willLevelUp && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-gold/20 bg-gold/[0.06] px-3 py-2.5">
            <Trophy className="h-4 w-4 shrink-0 text-gold-soft" />
            <p className="text-[9.5px] font-bold text-gold-soft">
              Bonus ini membuka Level {newOverview.next ? newOverview.next.id - 1 : 5}! Siap?
            </p>
          </div>
        )}

        <button type="submit" disabled={!amount} className="btn-primary mt-4 w-full py-3">
          <Plus className="h-4 w-4" />
          Tambahkan ke Path
        </button>
        <p className="mt-2.5 text-center text-[9px] font-medium text-ink-600">
          Bonus masuk ke tabungan, tidak menambah jatah belanja mingguan.
        </p>
      </form>
    </Modal>
  )
}

export function PaydayIncomeModal({
  open,
  onClose,
  allowance,
  savings,
  wallets = [],
  paydayWalletId,
  onConfirm,
}) {
  const [selectedId, setSelectedId] = useState(paydayWalletId)

  useEffect(() => {
    if (!open) return
    setSelectedId(
      wallets.some((wallet) => wallet.id === paydayWalletId)
        ? paydayWalletId
        : wallets[0]?.id,
    )
  }, [open, paydayWalletId, wallets])

  const target = wallets.find((wallet) => wallet.id === selectedId) || wallets[0]
  const netIncome = Math.max(0, allowance - savings)
  const nextBalance = (target?.balance || 0) + netIncome

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald-soft">
          <ArrowDownLeft className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Siklus baru</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            Uang saku masuk
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">
            Catat uang saku bulan ini ke wallet aslinya. Status tagihan akan direset.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
        <div className="flex items-center justify-between text-[9px] font-semibold">
          <span className="text-ink-500">Uang saku bulanan</span>
          <span className="font-tabular text-ink-300">{formatRupiah(allowance)}</span>
        </div>
        <div className="mt-2 flex items-center justify-between text-[9px] font-semibold">
          <span className="text-ink-500">Pindah ke Savings Path</span>
          <span className="font-tabular text-emerald-soft">−{formatRupiah(savings)}</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
          <span className="text-[9px] font-bold text-ink-300">Masuk ke wallet</span>
          <span className="font-tabular text-sm font-extrabold text-white">
            {formatRupiah(netIncome)}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <p className="mb-2 text-[10px] font-bold text-ink-500">Pilih wallet tujuan</p>
        <div className="grid gap-1.5 sm:grid-cols-2">
          {wallets.map((wallet) => {
            const Icon = getWalletIcon(wallet.type)
            const active = target?.id === wallet.id
            return (
              <button
                key={wallet.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedId(wallet.id)}
                className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition ${
                  active
                    ? 'border-emerald/30 bg-emerald/[0.07]'
                    : 'border-white/[0.06] bg-white/[0.025] hover:border-white/15'
                }`}
              >
                <span
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                  style={{ backgroundColor: `${wallet.color}1F`, color: wallet.color }}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[10.5px] font-bold text-ink-100">
                    {wallet.name}
                  </span>
                  <span className="font-tabular mt-0.5 block text-[9px] font-semibold text-ink-500">
                    {formatRupiah(wallet.balance)}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {target && (
        <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald/15 bg-emerald/[0.04] px-3.5 py-2.5">
          <span className="flex items-center gap-2 text-[9.5px] font-semibold text-ink-400">
            <Wallet className="h-3.5 w-3.5 text-emerald-soft" />
            {target.name} setelah masuk
          </span>
          <span className="font-tabular text-[12px] font-extrabold text-emerald-soft">
            {formatRupiah(nextBalance)}
          </span>
        </div>
      )}

      <button
        type="button"
        onClick={() => target && onConfirm(target.id)}
        disabled={!target}
        className="btn-primary mt-4 w-full py-3"
      >
        <ArrowDownLeft className="h-4 w-4" />
        Catat Uang Saku Masuk
      </button>
      <p className="mt-2.5 text-center text-[9px] font-medium text-ink-600">
        Riwayat dan saldo Path tetap tersimpan.
      </p>
    </Modal>
  )
}

function WalletOption({ wallet, active, onPick, role, balance }) {
  const Icon = getWalletIcon(wallet.type)
  const shownBalance = balance ?? wallet.balance
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={`${role} ${wallet.name}`}
      onClick={() => onPick(wallet.id)}
      className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
        active
          ? 'border-indigo/35 bg-indigo/[0.08]'
          : 'border-white/[0.06] bg-white/[0.025] hover:border-white/15'
      }`}
    >
      <span
        className="grid h-6 w-6 shrink-0 place-items-center rounded-lg"
        style={{ backgroundColor: `${wallet.color}1F`, color: wallet.color }}
      >
        <Icon className="h-3 w-3" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[10px] font-bold text-ink-100">{wallet.name}</span>
        <span
          className={`font-tabular mt-0.5 block text-[8.5px] font-semibold ${
            shownBalance < 0 ? 'text-coral-soft' : 'text-ink-500'
          }`}
        >
          {formatRupiah(shownBalance)}
        </span>
      </span>
    </button>
  )
}

export function TransferModal({
  open,
  onClose,
  wallets = [],
  paydayWalletId,
  onConfirm,
}) {
  const [fromId, setFromId] = useState('')
  const [toId, setToId] = useState('')
  const [amount, setAmount] = useState(0)
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return
    const preferred = wallets.find((wallet) => wallet.id === paydayWalletId) || wallets[0]
    const destination = wallets.find((wallet) => wallet.id !== preferred?.id) || wallets[1]
    setFromId(preferred?.id || '')
    setToId(destination?.id || '')
    setAmount(0)
    setNote('')
    setError('')
    setSubmitting(false)
  }, [open, wallets, paydayWalletId])

  const from = wallets.find((wallet) => wallet.id === fromId) || wallets[0]
  const to = wallets.find((wallet) => wallet.id === toId) || wallets.find((wallet) => wallet.id !== from?.id)
  const maxAmount = Math.max(0, from?.balance || 0)
  const fromAfter = (from?.balance || 0) - amount
  const toAfter = (to?.balance || 0) + amount
  const sameWallet = Boolean(from && to && from.id === to.id)
  const insufficient = amount > maxAmount
  const canSubmit =
    Boolean(from && to) && !sameWallet && amount > 0 && !insufficient

  const pickFrom = (walletId) => {
    if (walletId === toId) setToId(fromId)
    setFromId(walletId)
    setError('')
  }

  const pickTo = (walletId) => {
    if (walletId === fromId) setFromId(toId)
    setToId(walletId)
    setError('')
  }

  const swapWallets = () => {
    setFromId(toId)
    setToId(fromId)
    setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    if (submitting) return
    if (!from || !to) {
      setError('Butuh minimal dua wallet untuk transfer.')
      return
    }
    if (sameWallet) {
      setError('Pilih wallet tujuan yang berbeda.')
      return
    }
    if (!amount || amount <= 0) {
      setError('Isi nominal yang mau dipindahkan.')
      return
    }
    if (insufficient) {
      setError(`Saldo ${from.name} cuma ${formatRupiah(maxAmount)}.`)
      return
    }
    setSubmitting(true)
    onConfirm({
      fromWalletId: from.id,
      toWalletId: to.id,
      amount,
      note: note.trim(),
    })
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-indigo/20 bg-indigo/10 text-indigo-soft">
          <ArrowLeftRight className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Pindah saldo</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            Transfer antar wallet
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">
            Pindahkan dana tanpa mengubah total uangmu. Saldo kedua wallet dihitung
            presisi.
          </p>
        </div>
      </div>

      {wallets.length < 2 ? (
        <div className="mt-5 rounded-2xl border border-dashed border-white/[0.1] bg-white/[0.02] px-4 py-6 text-center">
          <p className="text-[11px] font-bold text-ink-200">Butuh minimal dua wallet</p>
          <p className="mx-auto mt-1 max-w-[250px] text-[9.5px] leading-relaxed text-ink-500">
            Tambahkan wallet lain lewat Atur Uang Saku, lalu transfer dananya ke sini.
          </p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold text-ink-500">Dari wallet</p>
            <span className="font-tabular text-[8.5px] font-semibold text-ink-500">
              Saldo {formatRupiah(maxAmount)}
            </span>
          </div>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {wallets.map((wallet) => (
              <WalletOption
                key={wallet.id}
                wallet={wallet}
                active={from?.id === wallet.id}
                onPick={pickFrom}
                role="Dari"
              />
            ))}
          </div>

          <div className="my-2.5 flex items-center gap-2">
            <span className="h-px flex-1 bg-white/[0.06]" />
            <button
              type="button"
              onClick={swapWallets}
              aria-label="Tukar wallet asal dan tujuan"
              className="grid h-7 w-7 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-ink-400 transition hover:border-indigo/30 hover:text-indigo-soft"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <span className="h-px flex-1 bg-white/[0.06]" />
          </div>

          <p className="text-[10px] font-bold text-ink-500">Ke wallet</p>
          <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {wallets.map((wallet) => (
              <WalletOption
                key={wallet.id}
                wallet={wallet}
                active={to?.id === wallet.id}
                onPick={pickTo}
                role="Ke"
              />
            ))}
          </div>

          <div className="mt-4">
            <label
              htmlFor="transfer-amount"
              className="mb-2 flex items-center justify-between text-[10px] font-bold text-ink-400"
            >
              <span>Nominal transfer</span>
              <button
                type="button"
                onClick={() => {
                  setAmount(maxAmount)
                  setError('')
                }}
                className="text-[8.5px] font-bold text-indigo-soft transition hover:text-white"
              >
                Semua saldo
              </button>
            </label>
            <CurrencyInput
              id="transfer-amount"
              value={amount}
              onChange={(value) => {
                setAmount(value)
                setError('')
              }}
              ariaLabel="Nominal transfer"
              placeholder="50.000"
              autoFocus
            />
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {[10_000, 25_000, 50_000, 100_000].map((preset) => {
                const disabled = preset > maxAmount
                return (
                  <button
                    key={preset}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      setAmount(preset)
                      setError('')
                    }}
                    className={`font-tabular rounded-xl border px-1.5 py-2 text-[9px] font-bold transition ${
                      amount === preset
                        ? 'border-indigo/35 bg-indigo/10 text-indigo-soft'
                        : 'border-white/[0.07] bg-white/[0.025] text-ink-400 hover:border-white/15 hover:text-white'
                    } disabled:cursor-not-allowed disabled:opacity-30`}
                  >
                    {formatRupiah(preset)}
                  </button>
                )
              })}
            </div>
          </div>

          <input
            type="text"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={48}
            placeholder="Catatan (opsional) — mis. tarik tunai ATM"
            className="mt-3 w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-indigo/30"
          />

          {from && to && (
            <div className="mt-3 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
              <div className="flex items-center justify-between gap-3 text-[9px] font-semibold">
                <span className="min-w-0 truncate text-ink-400">{from.name} setelah transfer</span>
                <span
                  className={`font-tabular shrink-0 ${
                    fromAfter < 0 ? 'text-coral-soft' : 'text-ink-200'
                  }`}
                >
                  {formatRupiah(fromAfter)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-[9px] font-semibold">
                <span className="min-w-0 truncate text-ink-400">{to.name} setelah menerima</span>
                <span className="font-tabular shrink-0 text-indigo-soft">
                  {formatRupiah(toAfter)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                <span className="text-[9px] font-bold text-ink-300">Total uang tetap</span>
                <span className="font-tabular text-[11px] font-extrabold text-white">
                  {formatRupiah((from.balance || 0) + (to.balance || 0))}
                </span>
              </div>
            </div>
          )}

          {error && <p className="mt-2 text-[10px] font-semibold text-coral-soft">{error}</p>}
          {!error && insufficient && (
            <p className="mt-2 text-[10px] font-semibold text-coral-soft">
              Saldo {from?.name || 'wallet'} tidak cukup untuk nominal ini.
            </p>
          )}

          <button
            type="submit"
            disabled={!canSubmit || submitting}
            className="btn-primary mt-4 w-full py-3 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeftRight className="h-4 w-4" />
            Pindahkan Dana
          </button>
          <p className="mt-2.5 text-center text-[9px] font-medium text-ink-600">
            Transfer tidak dihitung sebagai pengeluaran atau mengurangi jatah bebas.
          </p>
        </form>
      )}
    </Modal>
  )
}

const padNumber = (value) => String(value).padStart(2, '0')

const toDateTimeInput = (value) => {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return ''
  return `${date.getFullYear()}-${padNumber(date.getMonth() + 1)}-${padNumber(
    date.getDate(),
  )}T${padNumber(date.getHours())}:${padNumber(date.getMinutes())}`
}

const fromDateTimeInput = (value) => {
  const date = value ? new Date(value) : new Date()
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString()
}

const buildExpenseOptions = (envelopes = [], currentCategory) => {
  const envelopeOptions = envelopes.map((envelope) => ({
    key: `env-${envelope.id}`,
    name: envelope.name,
    icon: envelope.icon,
    color: envelope.color,
    bg: envelope.bg,
    envelopeId: envelope.id,
  }))
  const used = new Set(envelopeOptions.map((option) => normalizeCategoryName(option.name)))
  const freeOptions = QUICK_CATEGORIES.filter(
    (item) => !used.has(normalizeCategoryName(item.name)),
  ).map((item) => ({
    key: `free-${item.id}`,
    name: item.name,
    icon: item.icon,
    color: item.color,
    bg: item.bg,
    envelopeId: null,
  }))
  const options = [...envelopeOptions, ...freeOptions]
  if (
    currentCategory &&
    !options.some(
      (option) => normalizeCategoryName(option.name) === normalizeCategoryName(currentCategory),
    )
  ) {
    const meta = EXPENSE_META[currentCategory] || EXPENSE_META.Wishlist
    options.push({
      key: `cat-${normalizeCategoryName(currentCategory)}`,
      name: currentCategory,
      icon: meta.icon,
      color: meta.color,
      bg: meta.bg,
      envelopeId: null,
    })
  }
  return options
}

export function TransactionModal({
  open,
  onClose,
  transaction,
  wallets = [],
  paydayWalletId,
  envelopes = [],
  savings = 0,
  onSave,
  onDelete,
}) {
  const type = transaction?.type || 'expense'
  const [amount, setAmount] = useState(0)
  const [title, setTitle] = useState('')
  const [categoryKey, setCategoryKey] = useState('')
  const [walletId, setWalletId] = useState('')
  const [toWalletId, setToWalletId] = useState('')
  const [date, setDate] = useState('')
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const options = useMemo(
    () => (type === 'expense' ? buildExpenseOptions(envelopes, transaction?.category) : []),
    [type, envelopes, transaction?.category],
  )

  useEffect(() => {
    if (!open) return
    const tx = transaction
    const preferred =
      wallets.find((wallet) => wallet.id === tx?.walletId) ||
      wallets.find((wallet) => wallet.id === paydayWalletId) ||
      wallets[0]
    const other =
      wallets.find((wallet) => wallet.id === tx?.toWalletId) ||
      wallets.find((wallet) => wallet.id !== preferred?.id) ||
      wallets[1]
    setAmount(tx?.amount || 0)
    setTitle(tx?.title || '')
    setWalletId(preferred?.id || '')
    setToWalletId(other?.id || '')
    const matchedKey = tx?.envelopeId
      ? `env-${tx.envelopeId}`
      : options.find(
          (option) => normalizeCategoryName(option.name) === normalizeCategoryName(tx?.category),
        )?.key
    setCategoryKey(matchedKey || options[0]?.key || '')
    setDate(toDateTimeInput(tx?.date || new Date().toISOString()))
    setError('')
    setConfirmDelete(false)
    setSubmitting(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, transaction])

  const effectiveBalances = useMemo(() => {
    const map = new Map(wallets.map((wallet) => [wallet.id, wallet.balance]))
    if (transaction) {
      if (transaction.type === 'expense' && transaction.walletId) {
        map.set(
          transaction.walletId,
          (map.get(transaction.walletId) ?? 0) + transaction.amount,
        )
      }
      if (transaction.type === 'transfer') {
        if (transaction.walletId) {
          map.set(transaction.walletId, (map.get(transaction.walletId) ?? 0) + transaction.amount)
        }
        if (transaction.toWalletId) {
          map.set(
            transaction.toWalletId,
            (map.get(transaction.toWalletId) ?? 0) - transaction.amount,
          )
        }
      }
    }
    return map
  }, [wallets, transaction])

  const selectedOption = options.find((option) => option.key === categoryKey) || options[0]
  const expenseWallet = wallets.find((wallet) => wallet.id === walletId) || wallets[0]
  const expenseBalance = effectiveBalances.get(expenseWallet?.id) ?? 0
  const expenseAfter = expenseBalance - amount

  const from = wallets.find((wallet) => wallet.id === walletId) || wallets[0]
  const to =
    wallets.find((wallet) => wallet.id === toWalletId) ||
    wallets.find((wallet) => wallet.id !== from?.id)
  const fromBalance = effectiveBalances.get(from?.id) ?? 0
  const toBalance = effectiveBalances.get(to?.id) ?? 0
  const fromAfter = fromBalance - amount
  const toAfter = toBalance + amount
  const sameWallet = Boolean(from && to && from.id === to.id)
  const insufficient = amount > fromBalance

  const savingsBase = Math.max(
    0,
    (Number(savings) || 0) - (transaction?.type === 'savings' ? transaction.amount : 0),
  )
  const savingsAfter = savingsBase + amount

  const pickFrom = (nextId) => {
    if (nextId === toWalletId) setToWalletId(walletId)
    setWalletId(nextId)
    setError('')
  }

  const pickTo = (nextId) => {
    if (nextId === walletId) setWalletId(toWalletId)
    setToWalletId(nextId)
    setError('')
  }

  const submit = (event) => {
    event.preventDefault()
    if (submitting) return
    if (!amount || amount <= 0) {
      setError('Isi nominal lebih dari nol.')
      return
    }
    if (type === 'expense' && !selectedOption) {
      setError('Pilih kategori pengeluaran dulu.')
      return
    }
    if (type === 'transfer') {
      if (!from || !to) {
        setError('Butuh minimal dua wallet untuk transfer.')
        return
      }
      if (sameWallet) {
        setError('Pilih wallet tujuan yang berbeda.')
        return
      }
      if (insufficient) {
        setError(
          `Saldo ${from.name} setelah koreksi cuma ${formatRupiah(Math.max(0, fromBalance))}.`,
        )
        return
      }
    }
    if (type === 'savings' && savingsAfter < 0) {
      setError('Saldo Path tidak boleh minus.')
      return
    }

    const rawTitle = title.trim()
    let resolvedTitle = rawTitle
    if (type === 'expense') {
      const auto =
        transaction?.type === 'expense' &&
        rawTitle === transaction.title &&
        transaction.title === transaction.category
      if (!rawTitle || auto) resolvedTitle = selectedOption?.name || ''
    }
    if (type === 'transfer') {
      const auto =
        transaction?.type === 'transfer' &&
        rawTitle === transaction.title &&
        transaction.title === `Transfer ${transaction.walletName} → ${transaction.toWalletName}`
      if (!rawTitle || auto) resolvedTitle = from && to ? `Transfer ${from.name} → ${to.name}` : ''
    }

    setSubmitting(true)
    onSave({
      id: transaction?.id || null,
      type,
      amount,
      title: resolvedTitle,
      category: selectedOption?.name || transaction?.category || '',
      envelopeId: selectedOption?.envelopeId ?? null,
      walletId: type === 'expense' ? expenseWallet?.id || null : from?.id || null,
      toWalletId: type === 'transfer' ? to?.id || null : null,
      date: fromDateTimeInput(date),
    })
  }

  const heading =
    type === 'transfer'
      ? {
          eyebrow: 'Pindah saldo',
          title: 'Ubah transfer',
          description:
            'Koreksi nominal, wallet, atau tanggal. Saldo asal dan tujuan dihitung ulang dengan tepat.',
          icon: ArrowLeftRight,
          tone: 'border-indigo/20 bg-indigo/10 text-indigo-soft',
        }
      : type === 'savings'
        ? {
            eyebrow: 'Tabungan',
            title: 'Ubah tabungan',
            description:
              'Perubahan nominal akan menyesuaikan saldo Savings Path dan riwayatmu.',
            icon: PiggyBank,
            tone: 'border-emerald/20 bg-emerald/10 text-emerald-soft',
          }
        : {
            eyebrow: 'Pengeluaran',
            title: 'Ubah pengeluaran',
            description:
              'Perubahan akan mengoreksi saldo wallet dan kategori secara otomatis.',
            icon: ArrowUpRight,
            tone: 'border-coral/20 bg-coral/10 text-coral-soft',
          }
  const HeadingIcon = heading.icon

  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidth="max-w-md"
      className="max-h-[calc(100dvh-1rem)] overflow-y-auto sm:max-h-[calc(100dvh-3rem)]"
    >
      <div className="flex items-start gap-3 pr-7">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${heading.tone}`}
        >
          <HeadingIcon className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">{heading.eyebrow}</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            {heading.title}
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">{heading.description}</p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5">
        <label htmlFor="tx-amount" className="mb-2 block text-[10px] font-bold text-ink-400">
          Nominal
        </label>
        <CurrencyInput
          id="tx-amount"
          value={amount}
          onChange={(value) => {
            setAmount(value)
            setError('')
          }}
          ariaLabel="Nominal transaksi"
          placeholder="25.000"
          autoFocus
        />

        {type === 'expense' && (
          <>
            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold text-ink-500">Kategori</p>
              {options.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] px-3 py-2.5 text-[9.5px] text-ink-500">
                  Belum ada kategori. Tambahkan pos lewat Atur Uang Saku.
                </p>
              ) : (
                <div className="grid max-h-44 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                  {options.map((option) => {
                    const Icon = option.icon
                    const active = selectedOption?.key === option.key
                    return (
                      <button
                        key={option.key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setCategoryKey(option.key)
                          setError('')
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-left transition ${
                          active
                            ? 'border-emerald/35 bg-emerald/[0.08]'
                            : 'border-white/[0.06] bg-white/[0.025] hover:border-white/15'
                        }`}
                      >
                        <span
                          className="grid h-6 w-6 shrink-0 place-items-center rounded-lg"
                          style={{ backgroundColor: option.bg, color: option.color }}
                        >
                          <Icon className="h-3 w-3" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-[10px] font-bold text-ink-100">
                          {option.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="mt-4">
              <p className="mb-2 text-[10px] font-bold text-ink-500">Bayar dari wallet</p>
              {wallets.length === 0 ? (
                <p className="rounded-xl border border-dashed border-white/[0.1] px-3 py-2.5 text-[9.5px] text-ink-500">
                  Belum ada wallet. Tambahkan lewat Atur Uang Saku.
                </p>
              ) : (
                <div className="grid gap-1.5 sm:grid-cols-2">
                  {wallets.map((wallet) => (
                    <WalletOption
                      key={wallet.id}
                      wallet={wallet}
                      active={expenseWallet?.id === wallet.id}
                      onPick={setWalletId}
                      role="Bayar"
                      balance={effectiveBalances.get(wallet.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={60}
              placeholder="Judul transaksi (opsional)"
              className="mt-3 w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-emerald/30"
            />
          </>
        )}

        {type === 'transfer' && (
          <>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-[10px] font-bold text-ink-500">Dari wallet</p>
              <span className="font-tabular text-[8.5px] font-semibold text-ink-500">
                Tersedia {formatRupiah(Math.max(0, fromBalance))}
              </span>
            </div>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {wallets.map((wallet) => (
                <WalletOption
                  key={wallet.id}
                  wallet={wallet}
                  active={from?.id === wallet.id}
                  onPick={pickFrom}
                  role="Dari"
                  balance={effectiveBalances.get(wallet.id)}
                />
              ))}
            </div>

            <div className="my-2.5 flex items-center gap-2">
              <span className="h-px flex-1 bg-white/[0.06]" />
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/[0.08] bg-white/[0.03] text-ink-400">
                <ArrowLeftRight className="h-3.5 w-3.5" />
              </span>
              <span className="h-px flex-1 bg-white/[0.06]" />
            </div>

            <p className="text-[10px] font-bold text-ink-500">Ke wallet</p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {wallets.map((wallet) => (
                <WalletOption
                  key={wallet.id}
                  wallet={wallet}
                  active={to?.id === wallet.id}
                  onPick={pickTo}
                  role="Ke"
                  balance={effectiveBalances.get(wallet.id)}
                />
              ))}
            </div>

            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={48}
              placeholder="Catatan (opsional)"
              className="mt-3 w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-indigo/30"
            />

            {from && to && (
              <div className="mt-3 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
                <div className="flex items-center justify-between gap-3 text-[9px] font-semibold">
                  <span className="min-w-0 truncate text-ink-400">
                    {from.name} setelah transfer
                  </span>
                  <span
                    className={`font-tabular shrink-0 ${
                      fromAfter < 0 ? 'text-coral-soft' : 'text-ink-200'
                    }`}
                  >
                    {formatRupiah(fromAfter)}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3 text-[9px] font-semibold">
                  <span className="min-w-0 truncate text-ink-400">
                    {to.name} setelah menerima
                  </span>
                  <span className="font-tabular shrink-0 text-indigo-soft">
                    {formatRupiah(toAfter)}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-3">
                  <span className="text-[9px] font-bold text-ink-300">Total uang tetap</span>
                  <span className="font-tabular text-[11px] font-extrabold text-white">
                    {formatRupiah(fromBalance + toBalance)}
                  </span>
                </div>
              </div>
            )}
          </>
        )}

        {type === 'savings' && (
          <>
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={60}
              placeholder="Judul tabungan (opsional)"
              className="mt-3 w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-emerald/30"
            />
            <div className="mt-3 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
              <div className="flex items-center justify-between text-[9px] font-semibold">
                <span className="text-ink-400">Saldo Path sekarang</span>
                <span className="font-tabular text-ink-200">{formatRupiah(savingsBase)}</span>
              </div>
              <div className="mt-2 flex items-center justify-between text-[9px] font-semibold">
                <span className="text-ink-400">Setelah perubahan</span>
                <span
                  className={`font-tabular ${
                    savingsAfter < 0 ? 'text-coral-soft' : 'text-emerald-soft'
                  }`}
                >
                  {formatRupiah(savingsAfter)}
                </span>
              </div>
            </div>
          </>
        )}

        <div className="mt-4">
          <label htmlFor="tx-date" className="mb-2 block text-[10px] font-bold text-ink-400">
            Tanggal & waktu
          </label>
          <div className="relative">
            <CalendarClock className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
            <input
              id="tx-date"
              type="datetime-local"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              style={{ colorScheme: 'dark' }}
              className="w-full rounded-xl border border-white/[0.06] bg-[#0E1626] py-2.5 pl-9 pr-3 text-[11px] font-medium text-ink-100 outline-none transition focus:border-indigo/30"
            />
          </div>
        </div>

        {type === 'expense' && selectedOption && (
          <div className="mt-3 rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
            <div className="flex items-center justify-between gap-3 text-[9px] font-semibold">
              <span className="min-w-0 truncate text-ink-400">
                {selectedOption.name} · kategori
              </span>
              <span className="font-tabular shrink-0 text-ink-200">
                {selectedOption.envelopeId ? 'Saldo pos' : 'Jatah bebas'}
              </span>
            </div>
            {expenseWallet && (
              <div className="mt-2 flex items-center justify-between gap-3 text-[9px] font-semibold">
                <span className="min-w-0 truncate text-ink-400">
                  {expenseWallet.name} setelah transaksi
                </span>
                <span
                  className={`font-tabular shrink-0 ${
                    expenseAfter < 0 ? 'text-coral-soft' : 'text-ink-200'
                  }`}
                >
                  {formatRupiah(expenseAfter)}
                </span>
              </div>
            )}
            <p className="mt-2 text-[8.5px] font-medium leading-relaxed text-ink-600">
              Saldo pos dihitung otomatis dari nominal transaksi. Transaksi tanpa pos memakai
              jatah bebas mingguan.
            </p>
          </div>
        )}

        {error && <p className="mt-2 text-[10px] font-semibold text-coral-soft">{error}</p>}
        {!error && type === 'transfer' && insufficient && (
          <p className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-coral-soft">
            <AlertTriangle className="h-3.5 w-3.5" />
            Saldo {from?.name || 'wallet'} tidak cukup untuk nominal ini.
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn-primary mt-4 w-full py-3 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Simpan Perubahan
        </button>

        {transaction && (
          <div className="mt-3 border-t border-white/[0.06] pt-3">
            {confirmDelete ? (
              <div className="rounded-xl border border-coral/20 bg-coral/[0.05] p-3">
                <p className="text-[9.5px] font-semibold leading-relaxed text-coral-soft">
                  Hapus transaksi ini? Saldo wallet
                  {type === 'savings' ? ' dan Path' : ''} serta kategori akan dikoreksi otomatis.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="btn-secondary flex-1 py-2 text-[10px]"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitting(true)
                      onDelete(transaction.id)
                    }}
                    disabled={submitting}
                    className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-coral px-3 py-2 text-[10px] font-bold text-white transition hover:bg-coral/90 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Ya, hapus
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-coral/20 bg-coral/[0.04] px-3 py-2 text-[10px] font-bold text-coral-soft transition hover:bg-coral/10"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Hapus transaksi
              </button>
            )}
          </div>
        )}
      </form>
    </Modal>
  )
}

export function SavingsAdjustModal({ open, onClose, savings = 0, onConfirm }) {
  const [amount, setAmount] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open) return
    setAmount(savings)
    setError('')
  }, [open, savings])

  const delta = amount - savings
  const submit = (event) => {
    event.preventDefault()
    if (amount < 0) {
      setError('Saldo Path tidak boleh minus.')
      return
    }
    if (amount === savings) {
      setError('Saldo belum berubah.')
      return
    }
    onConfirm(amount)
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-emerald/20 bg-emerald/10 text-emerald-soft">
          <PiggyBank className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Koreksi saldo</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            Sesuaikan saldo Path
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">
            Samakan saldo tabungan dengan uang yang benar-benar kamu sisihkan.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5">
        <div className="rounded-2xl border border-white/[0.06] bg-[#0B1220] p-3.5">
          <div className="flex items-center justify-between text-[9px] font-semibold">
            <span className="text-ink-500">Saldo Path saat ini</span>
            <span className="font-tabular text-ink-200">{formatRupiah(savings)}</span>
          </div>
        </div>

        <label htmlFor="savings-amount" className="mb-2 mt-4 block text-[10px] font-bold text-ink-400">
          Saldo baru
        </label>
        <CurrencyInput
          id="savings-amount"
          value={amount}
          onChange={(value) => {
            setAmount(value)
            setError('')
          }}
          ariaLabel="Saldo Path baru"
          placeholder="0"
          autoFocus
        />

        <div className="mt-3 flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5">
          <span className="text-[9.5px] font-semibold text-ink-400">
            {delta === 0 ? 'Belum ada perubahan' : delta > 0 ? 'Menambah saldo' : 'Mengurangi saldo'}
          </span>
          <span
            className={`font-tabular text-[11px] font-extrabold ${
              delta > 0 ? 'text-emerald-soft' : delta < 0 ? 'text-coral-soft' : 'text-ink-400'
            }`}
          >
            {delta > 0 ? '+' : delta < 0 ? '−' : ''}
            {formatRupiah(Math.abs(delta))}
          </span>
        </div>

        {error && <p className="mt-2 text-[10px] font-semibold text-coral-soft">{error}</p>}

        <button
          type="submit"
          disabled={amount === savings}
          className="btn-primary mt-4 w-full py-3 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PiggyBank className="h-4 w-4" />
          Simpan Saldo Path
        </button>
        <p className="mt-2.5 text-center text-[9px] font-medium text-ink-600">
          Koreksi ini tidak dihitung sebagai pengeluaran dan tidak mengubah wallet.
        </p>
      </form>
    </Modal>
  )
}

export function WishlistEditModal({ open, item, onClose, onConfirm }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!open || !item) return
    setName(item.name)
    setPrice(item.price)
    setError('')
  }, [open, item])

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Nama barang tidak boleh kosong.')
      return
    }
    if (!price || price <= 0) {
      setError('Isi harga barang lebih dari nol.')
      return
    }
    onConfirm({
      id: item.id,
      name: name.trim(),
      price,
      createdAt: item.createdAt,
    })
  }

  return (
    <Modal open={open} onClose={onClose} maxWidth="max-w-md">
      <div className="flex items-start gap-3 pr-7">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-gold/20 bg-gold/10 text-gold-soft">
          <Sparkles className="h-5 w-5" />
        </span>
        <div>
          <p className="eyebrow">Wishlist</p>
          <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-white">
            Ubah barang wishlist
          </h2>
          <p className="mt-1 text-[10.5px] leading-relaxed text-ink-400">
            Perbarui nama atau harga. Cooldown 48 jam tetap berjalan.
          </p>
        </div>
      </div>

      <form onSubmit={submit} className="mt-5">
        <label htmlFor="wishlist-name" className="mb-2 block text-[10px] font-bold text-ink-400">
          Nama barang
        </label>
        <input
          id="wishlist-name"
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value)
            setError('')
          }}
          maxLength={60}
          placeholder="Contoh: Headphone baru"
          className="w-full rounded-xl border border-white/[0.06] bg-[#0E1626] px-3.5 py-2.5 text-[11px] font-medium text-ink-100 outline-none transition placeholder:text-ink-600 focus:border-gold/30"
        />

        <label htmlFor="wishlist-price" className="mb-2 mt-4 block text-[10px] font-bold text-ink-400">
          Harga
        </label>
        <CurrencyInput
          id="wishlist-price"
          value={price}
          onChange={(value) => {
            setPrice(value)
            setError('')
          }}
          ariaLabel="Harga wishlist"
          placeholder="150.000"
        />

        {error && <p className="mt-2 text-[10px] font-semibold text-coral-soft">{error}</p>}

        <button type="submit" className="btn-primary mt-4 w-full py-3">
          Simpan Perubahan
        </button>
      </form>
    </Modal>
  )
}

const CONFETTI = [
  { left: '7%', delay: '0s', duration: '2.8s', color: '#10B981', size: 7, rotate: '18deg' },
  { left: '14%', delay: '.35s', duration: '3.2s', color: '#6366F1', size: 5, rotate: '44deg' },
  { left: '22%', delay: '.1s', duration: '2.6s', color: '#F59E0B', size: 6, rotate: '-20deg' },
  { left: '30%', delay: '.55s', duration: '3.4s', color: '#F43F5E', size: 5, rotate: '70deg' },
  { left: '39%', delay: '.2s', duration: '2.9s', color: '#34D399', size: 8, rotate: '-35deg' },
  { left: '48%', delay: '.65s', duration: '3.1s', color: '#818CF8', size: 4, rotate: '12deg' },
  { left: '57%', delay: '.05s', duration: '2.7s', color: '#FBBF24', size: 7, rotate: '62deg' },
  { left: '65%', delay: '.45s', duration: '3.3s', color: '#10B981', size: 5, rotate: '-8deg' },
  { left: '73%', delay: '.25s', duration: '2.5s', color: '#6366F1', size: 7, rotate: '30deg' },
  { left: '81%', delay: '.7s', duration: '3.2s', color: '#F43F5E', size: 4, rotate: '-55deg' },
  { left: '89%', delay: '.15s', duration: '2.9s', color: '#F59E0B', size: 6, rotate: '40deg' },
  { left: '95%', delay: '.5s', duration: '3.4s', color: '#34D399', size: 5, rotate: '-24deg' },
]

export function LevelUpModal({ level, savings, onClose }) {
  if (!level) return null
  const Icon = level.icon || Trophy
  const upcoming = LEVELS.find((item) => item.id === level.id + 1)

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-center justify-center overflow-y-auto bg-[#040711]/85 p-4 backdrop-blur-lg">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            className="absolute top-[-20px] animate-[confetti-fall_linear_infinite] rounded-[2px]"
            style={{
              left: piece.left,
              width: piece.size,
              height: piece.size * 1.6,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              transform: `rotate(${piece.rotate})`,
              opacity: 0.75,
            }}
          />
        ))}
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[430px] w-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo/[0.1] blur-[100px]" />
      <div className="relative w-full max-w-[420px] animate-pop-in overflow-hidden rounded-[30px] border border-white/[0.1] bg-[#111827]/95 p-6 text-center shadow-[0_40px_120px_-20px_rgba(0,0,0,.9)] sm:p-8">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,.14),transparent_65%)]" />
        <div className="relative mx-auto mb-5 grid h-20 w-20 place-items-center">
          <span className="absolute inset-0 animate-pulse-glow rounded-full border border-gold/20 bg-gold/[0.08]" />
          <span className="absolute inset-2 rounded-full border border-dashed border-gold/25" />
          <div className="grid h-14 w-14 place-items-center rounded-full border border-gold/30 bg-gradient-to-br from-gold/20 to-transparent text-gold-soft shadow-[0_0_30px_-6px_rgba(245,158,11,.55)]">
            <Icon className="h-7 w-7" />
          </div>
          <Sparkles className="absolute -right-2 top-1 h-5 w-5 text-gold-soft" />
          <Star className="absolute -left-2 bottom-2 h-4 w-4 text-indigo-soft" />
        </div>

        <div className="relative">
          <span className="chip border-gold/20 bg-gold/[0.08] text-gold-soft">
            <PartyPopper className="h-3 w-3" />
            LEVEL UP!
          </span>
          <p className="mt-4 text-[9px] font-extrabold uppercase tracking-[0.2em] text-ink-500">
            Level {level.id} tercapai
          </p>
          <h2 className="mt-1.5 font-display text-[30px] font-bold tracking-[-0.04em] text-white">
            {level.name}
          </h2>
          <p className="mx-auto mt-2 max-w-[280px] text-[10.5px] leading-relaxed text-ink-400">
            Saldo Pathmu menyentuh {formatRupiah(level.target)}. Kerja bagus — ini bukan keberuntungan,
            ini kebiasaan.
          </p>

          <div className="mx-auto mt-5 max-w-[300px] rounded-2xl border border-gold/15 bg-gold/[0.035] p-3.5">
            <div className="flex items-center gap-2.5 text-left">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-gold/10 text-gold-soft">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[8px] font-extrabold uppercase tracking-[0.13em] text-ink-500">
                  Hadiah terbuka
                </p>
                <p className="mt-0.5 text-[10.5px] font-bold text-gold-soft">{level.unlock}</p>
              </div>
            </div>
          </div>

          <div className="mx-auto mt-3 flex max-w-[300px] items-center justify-between rounded-xl border border-white/[0.055] bg-white/[0.02] px-3 py-2.5">
            <span className="text-[9px] font-semibold text-ink-500">Total saldo Path</span>
            <span className="font-tabular text-[11px] font-extrabold text-emerald-soft">
              {formatRupiah(savings)}
            </span>
          </div>

          {upcoming && (
            <p className="mt-3 text-[8.5px] font-medium text-ink-600">
              Berikutnya: Level {upcoming.id} · {upcoming.name} di {formatRupiah(upcoming.target)}
            </p>
          )}

          <button type="button" onClick={onClose} className="btn-primary mt-5 w-full py-3 text-xs">
            Lanjutkan Perjalanan
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
