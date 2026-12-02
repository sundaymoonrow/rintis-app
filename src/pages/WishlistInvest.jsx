import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Compass,
  FastForward,
  Gift,
  GraduationCap,
  Landmark,
  LineChart,
  LockKeyhole,
  Pencil,
  Plus,
  Rocket,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Target,
  Timer,
  TrendingUp,
  Trash2,
  Wallet,
} from 'lucide-react'
import {
  COOLDOWN_MS,
  formatCountdown,
  formatRupiah,
  formatShortDate,
  getLevelOverview,
  investmentUnlocked,
  compoundUnlocked,
  marketsUnlocked,
} from '../lib/data'
import {
  CurrencyInput,
  EmptyState,
  ProgressBar,
  RingProgress,
  SparklePill,
} from '../components/ui'

const TABS = [
  { id: 'wishlist', label: 'Wishlist', icon: Gift },
  { id: 'invest', label: 'Investasi', icon: TrendingUp },
]

function WishlistForm({ onAdd }) {
  const [name, setName] = useState('')
  const [price, setPrice] = useState(0)
  const [error, setError] = useState('')

  const submit = (event) => {
    event.preventDefault()
    if (!name.trim()) {
      setError('Nama barangnya belum diisi.')
      return
    }
    if (!price) {
      setError('Masukkan perkiraan harganya.')
      return
    }
    onAdd({ name: name.trim(), price })
    setName('')
    setPrice(0)
    setError('')
  }

  return (
    <section className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Tahan dulu</p>
          <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
            Tambah ke wishlist
          </h2>
          <p className="mt-1 text-[10px] font-medium text-ink-500">
            Beri dirimu waktu 48 jam sebelum membeli.
          </p>
        </div>
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold/10 text-gold-soft">
          <Gift className="h-4 w-4" />
        </span>
      </div>

      <form onSubmit={submit} className="mt-5 space-y-3">
        <div>
          <label htmlFor="wish-name" className="mb-1.5 block text-[10px] font-bold text-ink-400">
            Barang yang kamu inginkan
          </label>
          <input
            id="wish-name"
            type="text"
            value={name}
            maxLength={56}
            onChange={(event) => {
              setName(event.target.value)
              setError('')
            }}
            placeholder="mis. Sepatu lari baru"
            className="input-base text-[12px]"
          />
        </div>
        <div>
          <label htmlFor="wish-price" className="mb-1.5 block text-[10px] font-bold text-ink-400">
            Perkiraan harga
          </label>
          <CurrencyInput
            id="wish-price"
            value={price}
            onChange={(value) => {
              setPrice(value)
              setError('')
            }}
            ariaLabel="Perkiraan harga barang"
            placeholder="250.000"
          />
        </div>
        {error && <p className="text-[10px] font-semibold text-coral-soft">{error}</p>}
        <button type="submit" disabled={!name.trim() || !price} className="btn-primary w-full py-3 text-[11px]">
          <Plus className="h-3.5 w-3.5" />
          Masukkan ke Wishlist
        </button>
      </form>

      <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo/15 bg-indigo/[0.04] px-3.5 py-3">
        <Timer className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-soft" />
        <p className="text-[9px] leading-relaxed text-ink-500">
          Cooldown 48 jam membantu memisahkan keinginan sesaat dari kebutuhan yang benar-benar layak dibeli.
        </p>
      </div>
    </section>
  )
}

function WishlistItem({ item, now, safeToSpend, onEdit, onRemove, onSimulate, onBuy }) {
  const remainingMs = item.createdAt + COOLDOWN_MS - now
  const countdown = formatCountdown(remainingMs)
  const ready = countdown.done
  const elapsed = Math.min(100, Math.max(0, ((now - item.createdAt) / COOLDOWN_MS) * 100))
  const affordable = safeToSpend >= item.price
  const shortfall = Math.max(0, item.price - safeToSpend)

  return (
    <article
      className={`group relative overflow-hidden rounded-[20px] border p-4 transition-all duration-300 ${
        ready
          ? 'border-emerald/20 bg-[radial-gradient(circle_at_100%_0%,rgba(16,185,129,.08),transparent_40%)]'
          : 'border-white/[0.07] bg-white/[0.02] hover:border-white/[0.12]'
      }`}
    >
      <div className="flex items-start gap-3">
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${
            ready
              ? 'border-emerald/20 bg-emerald/10 text-emerald-soft'
              : 'border-white/[0.07] bg-white/[0.035] text-gold-soft'
          }`}
        >
          {ready ? <CheckCircle2 className="h-[18px] w-[18px]" /> : <ShoppingBag className="h-[18px] w-[18px]" />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="truncate text-[12px] font-bold text-white">{item.name}</h3>
              <p className="mt-0.5 text-[9px] font-medium text-ink-500">
                Ditambahkan {formatShortDate(item.createdAt)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-0.5">
              <button
                type="button"
                onClick={() => onEdit(item)}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-500 opacity-70 transition hover:bg-white/[0.06] hover:text-white sm:opacity-0 sm:group-hover:opacity-100"
                aria-label={`Edit ${item.name}`}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="grid h-7 w-7 place-items-center rounded-lg text-ink-500 opacity-70 transition hover:bg-coral/10 hover:text-coral-soft sm:opacity-0 sm:group-hover:opacity-100"
                aria-label={`Hapus ${item.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
          <p className="font-tabular mt-2 text-xl font-extrabold tracking-tight text-white">
            {formatRupiah(item.price)}
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-white/[0.055] bg-[#0B1220]/55 px-3 py-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {ready ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald" />
            ) : (
              <Clock3 className="h-3.5 w-3.5 text-indigo-soft" />
            )}
            <span className={`text-[9px] font-bold ${ready ? 'text-emerald-soft' : 'text-ink-300'}`}>
              {ready ? 'Cooldown selesai' : 'Sisa cooldown'}
            </span>
          </div>
          {ready ? (
            <span className="chip border-emerald/20 bg-emerald/10 text-emerald-soft">
              <Check className="h-2.5 w-2.5" />
              Siap diputuskan
            </span>
          ) : (
            <div className="font-tabular flex items-center gap-1 text-[10px] font-extrabold text-white">
              <span>{countdown.hours}</span>
              <span className="text-ink-600">:</span>
              <span>{countdown.minutes}</span>
              <span className="text-ink-600">:</span>
              <span>{countdown.seconds}</span>
            </div>
          )}
        </div>
        <ProgressBar
          value={ready ? 100 : elapsed}
          tone={ready ? 'emerald' : 'indigo'}
          height="h-1"
          className="mt-2.5"
        />
        <div className="mt-2 flex items-center justify-between text-[8px] font-semibold text-ink-600">
          <span>0 jam</span>
          <span>48 jam</span>
        </div>
      </div>

      <div
        className={`mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 ${
          affordable
            ? 'border-emerald/15 bg-emerald/[0.045]'
            : 'border-coral/15 bg-coral/[0.045]'
        }`}
      >
        {affordable ? (
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald" />
        ) : (
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-soft" />
        )}
        <div className="min-w-0">
          <p className={`text-[9.5px] font-bold ${affordable ? 'text-emerald-soft' : 'text-coral-soft'}`}>
            {affordable ? 'Cukup dari jatah mingguan' : `Kurang ${formatRupiah(shortfall)}`}
          </p>
          <p className="mt-0.5 text-[8.5px] leading-relaxed text-ink-500">
            {affordable
              ? `Sisa jatah amanmu ${formatRupiah(Math.max(0, safeToSpend))}.`
              : `Jatah bebas mingguanmu saat ini ${formatRupiah(Math.max(0, safeToSpend))}.`}
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        {!ready && (
          <button
            type="button"
            onClick={() => onSimulate(item.id)}
            className="btn-secondary px-3 py-2 text-[9.5px]"
          >
            <FastForward className="h-3 w-3" />
            Simulasikan 48 Jam Berlalu
          </button>
        )}
        {ready && (
          <button
            type="button"
            onClick={() => onBuy(item)}
            disabled={!affordable}
            className={`${affordable ? 'btn-primary' : 'btn-secondary'} flex-1 px-3 py-2 text-[9.5px]`}
          >
            <ShoppingBag className="h-3 w-3" />
            {affordable ? 'Beli sekarang' : 'Jatah belum cukup'}
          </button>
        )}
        {!ready && (
          <div className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-white/[0.05] px-3 py-2 text-[9px] font-semibold text-ink-600">
            <LockKeyhole className="h-3 w-3" />
            Beli setelah cooldown
          </div>
        )}
      </div>
    </article>
  )
}

function WishlistView({
  state,
  finance,
  onAddWishlist,
  onRemoveWishlist,
  onEditWishlist,
  onSimulateWishlist,
  onBuyWishlist,
}) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const items = [...state.wishlist].sort((a, b) => b.createdAt - a.createdAt)
  const cooling = items.filter((item) => item.createdAt + COOLDOWN_MS > now).length
  const ready = items.length - cooling

  return (
    <div className="animate-fade-in">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo/10 text-indigo-soft">
            <Clock3 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-ink-500">Cooldown aktif</p>
            <p className="font-tabular mt-1 text-sm font-extrabold text-white">{cooling} barang</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-emerald/10 text-emerald">
            <CheckCircle2 className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-ink-500">Siap diputuskan</p>
            <p className="font-tabular mt-1 text-sm font-extrabold text-white">{ready} barang</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold/10 text-gold-soft">
            <Wallet className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-ink-500">Jatah aman mingguan</p>
            <p className="font-tabular mt-1 text-sm font-extrabold text-white">
              {formatRupiah(Math.max(0, finance.safeToSpend))}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-5">
          <WishlistForm onAdd={onAddWishlist} />

          <section className="rounded-[20px] border border-white/[0.055] bg-white/[0.018] p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/[0.04] text-ink-300">
                <Timer className="h-3.5 w-3.5" />
              </span>
              <p className="text-[10.5px] font-bold text-ink-100">Cara kerja cooldown</p>
            </div>
            <div className="mt-3 space-y-2.5">
              {[
                'Catat barang dan harganya.',
                'Tunggu 48 jam. Jangan checkout dulu.',
                'Setelah cooldown, putuskan dengan tenang.',
              ].map((step, index) => (
                <div key={step} className="flex items-start gap-2.5">
                  <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-indigo/10 text-[8px] font-extrabold text-indigo-soft">
                    {index + 1}
                  </span>
                  <p className="text-[9.5px] leading-relaxed text-ink-500">{step}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="card p-5 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="eyebrow">Wishlist kamu</p>
              <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
                Ingin vs butuh
              </h2>
            </div>
            <span className="font-tabular text-[10px] font-semibold text-ink-500">{items.length} barang</span>
          </div>

          {items.length === 0 ? (
            <div className="mt-5">
              <EmptyState
                icon={Gift}
                title="Wishlist masih kosong"
                description="Tulis satu barang yang sedang kamu pikirkan. Cooldown 48 jam akan membantumu menilai ulang."
              />
            </div>
          ) : (
            <div className="mt-4 grid gap-3">
              {items.map((item) => (
                <WishlistItem
                  key={item.id}
                  item={item}
                  now={now}
                  safeToSpend={finance.safeToSpend}
                  onEdit={onEditWishlist}
                  onRemove={onRemoveWishlist}
                  onSimulate={onSimulateWishlist}
                  onBuy={onBuyWishlist}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

function InvestmentLocked({ savings, onOpenBonus, onNavigate }) {
  const overview = getLevelOverview(savings)
  const progress = Math.min(100, (savings / 1_000_000) * 100)
  const shortfall = Math.max(0, 1_000_000 - savings)

  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden rounded-[28px] border border-indigo/20 bg-[radial-gradient(circle_at_80%_15%,rgba(99,102,241,.2),transparent_42%),radial-gradient(circle_at_10%_100%,rgba(16,185,129,.08),transparent_40%)] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-indigo/10" />
        <div className="pointer-events-none absolute -right-6 -top-10 h-44 w-44 rounded-full border border-indigo/10" />
        <div className="relative flex flex-col items-start gap-7 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <SparklePill tone="indigo" icon={LockKeyhole}>Terkunci · Butuh Level 3</SparklePill>
            <h2 className="mt-4 max-w-lg font-display text-[28px] font-bold leading-[1.08] tracking-[-0.04em] text-white sm:text-[36px]">
              Dana darurat dulu,
              <br />
              <span className="text-indigo-soft">cuan kemudian.</span>
            </h2>
            <p className="mt-3 max-w-md text-xs leading-relaxed text-ink-400 sm:text-[13px]">
              Investasi baru dibuka setelah saldo Path-mu menyentuh Rp 1.000.000. Bukan untuk
              menghalangimu — ini supaya kamu tidak perlu menjual investasi saat keadaan darurat.
            </p>

            <div className="mt-6 max-w-md rounded-2xl border border-white/[0.07] bg-[#0B1220]/55 p-4 backdrop-blur-sm">
              <div className="flex items-center justify-between text-[9.5px] font-semibold">
                <span className="text-ink-400">Progres menuju Level 3</span>
                <span className="font-tabular text-indigo-soft">{Math.round(progress)}%</span>
              </div>
              <ProgressBar value={progress} tone="indigo" height="h-2" className="mt-2.5" shimmer />
              <div className="mt-2.5 flex items-center justify-between">
                <span className="font-tabular text-[10px] font-extrabold text-white">
                  {formatRupiah(savings)}
                </span>
                <span className="font-tabular text-[9.5px] font-semibold text-ink-500">
                  {formatRupiah(shortfall)} lagi
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={onOpenBonus} className="btn-primary px-4 text-[11px]">
                <Plus className="h-3.5 w-3.5" />
                Tambah Bonus ke Path
              </button>
              <button type="button" onClick={() => onNavigate('path')} className="btn-secondary px-4 text-[11px]">
                Buka Savings Path
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="relative flex w-full shrink-0 justify-center md:w-auto">
            <div className="relative grid h-40 w-40 place-items-center sm:h-48 sm:w-48">
              <div className="absolute inset-0 animate-pulse-glow rounded-full border border-indigo/20 bg-indigo/[0.04]" />
              <div className="absolute inset-4 rounded-full border border-dashed border-indigo/20" />
              <div className="grid h-24 w-24 place-items-center rounded-full border border-indigo/25 bg-[#111831] text-indigo-soft shadow-glow-indigo sm:h-28 sm:w-28">
                <LockKeyhole className="h-9 w-9" />
              </div>
              <span className="absolute -bottom-1 rounded-full border border-white/[0.08] bg-[#0B1220] px-3 py-1 text-[8px] font-extrabold uppercase tracking-[0.14em] text-ink-400">
                Level 3 reward
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Lindungi dulu',
            text: 'Dana darurat mencegahmu berutang saat ban bocor atau kuota mendadak habis.',
            tone: 'emerald',
          },
          {
            icon: Target,
            title: 'Sabar itu fitur',
            text: `Kamu hanya butuh ${formatRupiah(shortfall)} lagi dari posisi sekarang untuk membuka akses.`,
            tone: 'indigo',
          },
          {
            icon: GraduationCap,
            title: 'Belajar tanpa risiko',
            text: 'Setelah terbuka, mulai dari reksadana pasar uang dengan risiko rendah.',
            tone: 'gold',
          },
        ].map((item) => {
          const Icon = item.icon
          const colors = {
            emerald: 'border-emerald/15 bg-emerald/[0.045] text-emerald',
            indigo: 'border-indigo/15 bg-indigo/[0.045] text-indigo-soft',
            gold: 'border-gold/15 bg-gold/[0.045] text-gold-soft',
          }
          return (
            <div key={item.title} className="card p-4">
              <span className={`grid h-9 w-9 place-items-center rounded-xl border ${colors[item.tone]}`}>
                <Icon className="h-4 w-4" />
              </span>
              <p className="mt-3 text-[11px] font-bold text-white">{item.title}</p>
              <p className="mt-1.5 text-[9.5px] leading-relaxed text-ink-500">{item.text}</p>
            </div>
          )
        })}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-white/[0.055] bg-white/[0.018] px-4 py-3 text-center">
        <ShieldAlert className="h-3.5 w-3.5 text-ink-500" />
        <p className="text-[9px] font-medium text-ink-500">
          Investasi mengandung risiko. Materi di Rintis hanya simulasi edukasi, bukan saran keuangan.
        </p>
      </div>
    </div>
  )
}

function ProductCard({ icon: Icon, title, risk, projected, locked, lockNote, tone, badge }) {
  const styles = {
    emerald: 'border-emerald/18 bg-[radial-gradient(circle_at_100%_0%,rgba(16,185,129,.09),transparent_45%)]',
    indigo: 'border-indigo/18 bg-[radial-gradient(circle_at_100%_0%,rgba(99,102,241,.1),transparent_45%)]',
    gold: 'border-gold/18 bg-[radial-gradient(circle_at_100%_0%,rgba(245,158,11,.09),transparent_45%)]',
  }
  const iconStyles = {
    emerald: 'bg-emerald/10 text-emerald',
    indigo: 'bg-indigo/10 text-indigo-soft',
    gold: 'bg-gold/10 text-gold-soft',
  }
  return (
    <div className={`relative overflow-hidden rounded-[22px] border p-5 ${locked ? 'border-white/[0.06]' : styles[tone]}`}>
      {locked && <div className="absolute inset-0 bg-[#0B0F19]/45 backdrop-blur-[1.5px]" />}
      <div className="relative">
        <div className="flex items-start justify-between">
          <span className={`grid h-10 w-10 place-items-center rounded-xl ${locked ? 'bg-white/[0.04] text-ink-600' : iconStyles[tone]}`}>
            {locked ? <LockKeyhole className="h-4 w-4" /> : <Icon className="h-[18px] w-[18px]" />}
          </span>
          {badge && (
            <span className="chip border-white/[0.08] bg-white/[0.04] text-ink-400">{badge}</span>
          )}
        </div>
        <h3 className={`mt-3.5 text-[13px] font-bold ${locked ? 'text-ink-500' : 'text-white'}`}>{title}</h3>
        <p className="mt-1 text-[9px] font-medium text-ink-500">
          {locked ? lockNote : `Risiko ${risk} · Potensi ${projected}/tahun`}
        </p>
        {locked && (
          <div className="mt-4 flex items-center gap-1.5 text-[9px] font-bold text-ink-500">
            <LockKeyhole className="h-3 w-3" />
            Terkunci
          </div>
        )}
        {!locked && (
          <div className="mt-4 flex items-center gap-1.5 text-[9px] font-bold text-emerald-soft">
            <CheckCircle2 className="h-3 w-3" />
            Tersedia
          </div>
        )}
      </div>
    </div>
  )
}

function CompoundCard({ unlocked, savings, level }) {
  const [monthly, setMonthly] = useState(50_000)
  const [years, setYears] = useState(5)
  const [rate, setRate] = useState(8)
  const monthlyRate = rate / 100 / 12
  const months = years * 12
  const initial = Math.max(0, savings)
  const future =
    initial * Math.pow(1 + monthlyRate, months) +
    (monthlyRate > 0
      ? monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
      : monthly * months)
  const invested = initial + monthly * months
  const growth = Math.max(0, future - invested)
  const shortfall = Math.max(0, 1_500_000 - savings)

  if (!unlocked) {
    return (
      <section className="card mt-4 overflow-hidden p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo/10 text-indigo-soft">
              <TrendingUp className="h-[18px] w-[18px]" />
            </span>
            <div>
              <p className="eyebrow">Level 4 reward</p>
              <h3 className="mt-1 text-sm font-bold text-white">Simulasi Compound Interest</h3>
            </div>
          </div>
          <SparklePill tone="indigo" icon={LockKeyhole}>Terkunci</SparklePill>
        </div>
        <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/[0.06] bg-[#0B1220] p-4">
          <div className="pointer-events-none select-none opacity-25 blur-[2px]">
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((item) => (
                <div key={item}>
                  <div className="h-2 w-16 rounded bg-white/10" />
                  <div className="mt-2 h-4 w-20 rounded bg-white/15" />
                </div>
              ))}
            </div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-[#0B1220]/55 backdrop-blur-[1px]">
            <LockKeyhole className="h-4 w-4 text-indigo-soft" />
            <p className="text-[9.5px] font-bold text-ink-300">
              Butuh {formatRupiah(shortfall)} lagi untuk Level 4
            </p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="card mt-4 overflow-hidden p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo/10 text-indigo-soft">
            <TrendingUp className="h-[18px] w-[18px]" />
          </span>
          <div>
            <p className="eyebrow">Level 4 unlocked</p>
            <h3 className="mt-1 text-sm font-bold text-white">Simulasi Compound Interest</h3>
            <p className="mt-1 text-[9px] text-ink-500">Lihat bagaimana waktu bekerja untuk uangmu.</p>
          </div>
        </div>
        <SparklePill tone="emerald" icon={Check}>Aktif</SparklePill>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[9.5px] font-bold text-ink-400">
              <span>Setoran bulanan</span>
              <span className="font-tabular text-indigo-soft">{formatRupiah(monthly)}</span>
            </label>
            <input
              type="range"
              min="0"
              max="500000"
              step="25000"
              value={monthly}
              onChange={(event) => setMonthly(Number(event.target.value))}
              aria-label="Setoran bulanan"
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[9.5px] font-bold text-ink-400">
              <span>Jangka waktu</span>
              <span className="font-tabular text-indigo-soft">{years} tahun</span>
            </label>
            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={years}
              onChange={(event) => setYears(Number(event.target.value))}
              aria-label="Jangka waktu investasi"
            />
          </div>
          <div>
            <label className="mb-1.5 flex items-center justify-between text-[9.5px] font-bold text-ink-400">
              <span>Asumsi return</span>
              <span className="font-tabular text-indigo-soft">{rate}% / tahun</span>
            </label>
            <input
              type="range"
              min="1"
              max="15"
              step="1"
              value={rate}
              onChange={(event) => setRate(Number(event.target.value))}
              aria-label="Asumsi return tahunan"
            />
          </div>
          <div className="rounded-xl border border-white/[0.055] bg-white/[0.02] px-3 py-2.5">
            <div className="flex items-center justify-between text-[9px] font-semibold">
              <span className="text-ink-500">Modal awal (saldo Path)</span>
              <span className="font-tabular text-ink-200">{formatRupiah(initial)}</span>
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-indigo/15 bg-[radial-gradient(circle_at_90%_0%,rgba(99,102,241,.16),transparent_50%)] p-4">
          <p className="text-[8.5px] font-extrabold uppercase tracking-[0.16em] text-ink-500">Estimasi nilai akhir</p>
          <p className="font-tabular mt-2 font-display text-[28px] font-bold tracking-tight text-white sm:text-[32px]">
            {formatRupiah(Math.round(future))}
          </p>
          <div className="mt-3 flex items-center gap-1.5 text-[9px] font-semibold text-emerald-soft">
            <TrendingUp className="h-3 w-3" />
            +{formatRupiah(Math.round(growth))} dari bunga berbunga
          </div>
          <div className="mt-4 space-y-2 border-t border-white/[0.06] pt-3">
            <div className="flex items-center justify-between text-[9px]">
              <span className="text-ink-500">Total modal disetor</span>
              <span className="font-tabular font-bold text-ink-200">{formatRupiah(invested)}</span>
            </div>
            <div className="flex items-center justify-between text-[9px]">
              <span className="text-ink-500">Total potensi imbal hasil</span>
              <span className="font-tabular font-bold text-emerald-soft">+{formatRupiah(Math.round(growth))}</span>
            </div>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald to-indigo"
              style={{ width: `${Math.min(100, (invested / future) * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-[8px] leading-relaxed text-ink-600">
            Simulasi, bukan jaminan. Hasil investasi bisa berbeda.
          </p>
        </div>
      </div>
    </section>
  )
}

function InvestmentUnlocked({ savings, onOpenBonus, onNavigate }) {
  const canCompound = compoundUnlocked(savings)
  const canMarkets = marketsUnlocked(savings)
  return (
    <div className="animate-fade-in">
      <section className="relative overflow-hidden rounded-[28px] border border-emerald/15 bg-[radial-gradient(circle_at_85%_0%,rgba(16,185,129,.14),transparent_42%),radial-gradient(circle_at_10%_100%,rgba(99,102,241,.1),transparent_42%)] p-6 sm:p-7">
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <SparklePill tone="emerald" icon={CheckCircle2}>Investasi terbuka</SparklePill>
            <h2 className="mt-4 font-display text-[27px] font-bold tracking-[-0.035em] text-white sm:text-[33px]">
              Mulai dari yang <span className="text-emerald-soft">aman.</span>
            </h2>
            <p className="mt-2 max-w-lg text-xs leading-relaxed text-ink-400">
              Dana daruratmu sudah di posisi aman. Kenali instrumen berisiko rendah sebelum naik kelas.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <RingProgress value={Math.min(100, (savings / 1_500_000) * 100)} size={88} stroke={6} tone="indigo">
              <div className="text-center">
                <p className="font-display text-lg font-bold leading-none text-white">
                  {getLevelOverview(savings).next ? `L${getLevelOverview(savings).next.id}` : 'MAX'}
                </p>
                <p className="mt-0.5 text-[7px] font-bold uppercase tracking-wider text-ink-500">Level</p>
              </div>
            </RingProgress>
            <div>
              <p className="text-[8.5px] font-extrabold uppercase tracking-[0.14em] text-ink-500">Saldo Path</p>
              <p className="font-tabular mt-1 text-xl font-extrabold text-white">{formatRupiah(savings)}</p>
              <button
                type="button"
                onClick={onOpenBonus}
                className="mt-1.5 flex items-center gap-1 text-[9px] font-bold text-emerald-soft hover:text-white"
              >
                <Plus className="h-3 w-3" /> Tambah bonus
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <ProductCard
          icon={Landmark}
          title="Reksadana Pasar Uang"
          risk="rendah"
          projected="±4,5–5,5%"
          tone="emerald"
          badge="LEVEL 3"
        />
        <ProductCard
          icon={Compass}
          title="Reksadana Indeks"
          risk="menengah"
          projected="±8–10%"
          locked={!canMarkets}
          lockNote={`Butuh Level 5 · ${formatRupiah(Math.max(0, 2_500_000 - savings))} lagi`}
          tone="indigo"
          badge="LEVEL 5"
        />
        <ProductCard
          icon={LineChart}
          title="Saham Pilihan"
          risk="tinggi"
          projected="fluktuatif"
          locked={!canMarkets}
          lockNote={`Butuh Level 5 · ${formatRupiah(Math.max(0, 2_500_000 - savings))} lagi`}
          tone="gold"
          badge="LEVEL 5"
        />
      </div>

      <CompoundCard unlocked={canCompound} savings={savings} level={getLevelOverview(savings).levelNumber} />

      {canMarkets ? (
        <section className="mt-4 overflow-hidden rounded-[24px] border border-gold/15 bg-[radial-gradient(circle_at_100%_0%,rgba(245,158,11,.1),transparent_45%)] p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gold/10 text-gold-soft">
                <Rocket className="h-5 w-5" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-white">Index Explorer Mode</p>
                  <SparklePill tone="gold" icon={Sparkles}>Terbuka</SparklePill>
                </div>
                <p className="mt-1 text-[9.5px] text-ink-500">
                  Reksadana indeks & saham sudah bisa kamu pelajari.
                </p>
              </div>
            </div>
            <button type="button" onClick={onNavigate} className="btn-secondary px-4 py-2 text-[10px]">
              Lihat peta level
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      ) : (
        <section className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.055] bg-white/[0.018] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <LockKeyhole className="h-3.5 w-3.5 text-ink-500" />
            <p className="text-[9.5px] font-medium text-ink-500">
              Reksadana indeks & saham terbuka di Level 5, saldo {formatRupiah(2_500_000)}.
            </p>
          </div>
          <button type="button" onClick={onOpenBonus} className="text-[9px] font-bold text-indigo-soft hover:text-white">
            Tambah bonus untuk naik level
          </button>
        </section>
      )}

      <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-coral/10 bg-coral/[0.025] px-4 py-3">
        <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral-soft" />
        <p className="text-[8.5px] leading-relaxed text-ink-500">
          Rintis bukan platform investasi. Semua angka return adalah asumsi simulasi untuk edukasi.
          Pelajari prospektus dan risikonya sebelum berinvestasi.
        </p>
      </div>
    </div>
  )
}

export function WishlistInvest({
  state,
  finance,
  onAddWishlist,
  onRemoveWishlist,
  onEditWishlist,
  onSimulateWishlist,
  onBuyWishlist,
  onOpenBonus,
  onNavigate,
}) {
  const [tab, setTab] = useState('wishlist')
  const unlocked = investmentUnlocked(state.savings)
  const wishlistCount = state.wishlist.length

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Sabar, lalu tumbuh</p>
          <h1 className="mt-2 font-display text-[28px] font-bold tracking-[-0.04em] text-white sm:text-[32px]">
            Wishlist & Investasi
          </h1>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-ink-400 sm:text-[13px]">
            Beri jeda untuk keinginan, buka akses untuk pertumbuhan.
          </p>
        </div>
        <div className="flex rounded-2xl border border-white/[0.07] bg-[#0E1626] p-1">
          {TABS.map((item) => {
            const Icon = item.icon
            const active = tab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-[10.5px] font-bold transition ${
                  active
                    ? item.id === 'invest'
                      ? 'bg-indigo/15 text-indigo-soft shadow-sm'
                      : 'bg-emerald/15 text-emerald-soft shadow-sm'
                    : 'text-ink-500 hover:text-ink-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
                {item.id === 'invest' && !unlocked && <LockKeyhole className="h-2.5 w-2.5" />}
                {item.id === 'wishlist' && wishlistCount > 0 && (
                  <span className="rounded-full bg-white/[0.07] px-1.5 py-0.5 text-[8px] text-ink-300">
                    {wishlistCount}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-6">
        {tab === 'wishlist' ? (
          <WishlistView
            state={state}
            finance={finance}
            onAddWishlist={onAddWishlist}
            onRemoveWishlist={onRemoveWishlist}
            onEditWishlist={onEditWishlist}
            onSimulateWishlist={onSimulateWishlist}
            onBuyWishlist={onBuyWishlist}
          />
        ) : unlocked ? (
          <InvestmentUnlocked savings={state.savings} onOpenBonus={onOpenBonus} onNavigate={onNavigate} />
        ) : (
          <InvestmentLocked savings={state.savings} onOpenBonus={onOpenBonus} onNavigate={onNavigate} />
        )}
      </div>
    </div>
  )
}
