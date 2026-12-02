import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowRight,
  PartyPopper,
  PiggyBank,
  Plus,
  Sparkles,
  Star,
  Trophy,
  Wallet,
} from 'lucide-react'
import {
  LEVELS,
  formatRupiah,
  getLevelOverview,
  getWalletIcon,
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

function WalletOption({ wallet, active, onPick, role }) {
  const Icon = getWalletIcon(wallet.type)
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
            wallet.balance < 0 ? 'text-coral-soft' : 'text-ink-500'
          }`}
        >
          {formatRupiah(wallet.balance)}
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
