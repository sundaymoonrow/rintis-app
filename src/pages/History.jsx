import { useMemo, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CalendarClock,
  Check,
  ChevronRight,
  Filter,
  LockKeyhole,
  Pencil,
  PiggyBank,
  ReceiptText,
  Search,
  ShieldCheck,
  TrendingDown,
  Wallet,
} from 'lucide-react'
import {
  EXPENSE_META,
  formatRupiah,
  formatShortDate,
  formatTime,
  getBillIcon,
  getTimingLabel,
  matchEnvelope,
} from '../lib/data'
import { EmptyState, ProgressBar } from '../components/ui'

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'expense', label: 'Pengeluaran' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'savings', label: 'Tabungan' },
]

function SummaryCard({ icon: Icon, label, value, meta, tone = 'emerald' }) {
  const classes = {
    emerald: 'border-emerald/15 bg-emerald/[0.045] text-emerald-soft',
    indigo: 'border-indigo/15 bg-indigo/[0.045] text-indigo-soft',
    gold: 'border-gold/15 bg-gold/[0.045] text-gold-soft',
    coral: 'border-coral/15 bg-coral/[0.045] text-coral-soft',
  }
  return (
    <div className="card flex items-center gap-3 p-4">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl border ${classes[tone]}`}>
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-ink-500">{label}</p>
        <p className="font-tabular mt-1 truncate text-base font-extrabold text-white">{value}</p>
        <p className="mt-0.5 truncate text-[9px] font-medium text-ink-500">{meta}</p>
      </div>
    </div>
  )
}

function FixedBillRow({ bill, paid, envelope, onToggle }) {
  const Icon = getBillIcon(bill.iconKey)
  const spent = envelope?.spent || 0
  const remaining = envelope ? envelope.remaining : bill.amount
  const over = remaining < 0
  const progress =
    bill.amount > 0 ? Math.min(100, (spent / bill.amount) * 100) : spent > 0 ? 100 : 0
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={paid}
      onClick={() => onToggle(bill.id)}
      className={`group flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3.5 text-left transition-all duration-200 ${
        paid
          ? 'border-emerald/[0.1] bg-emerald/[0.035]'
          : 'border-white/[0.06] bg-white/[0.018] hover:border-white/[0.12] hover:bg-white/[0.035]'
      }`}
    >
      <span
        className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition ${
          paid
            ? 'border-emerald bg-emerald text-[#04150f]'
            : 'border-white/15 bg-transparent text-transparent group-hover:border-white/30'
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3.5} />
      </span>
      <span
        className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${
          paid ? 'bg-emerald/[0.08] text-emerald/70' : 'bg-white/[0.045] text-ink-300'
        }`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={`block truncate text-[11.5px] font-bold ${
            paid ? 'text-ink-400 line-through decoration-ink-600' : 'text-ink-100'
          }`}
        >
          {bill.name}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-1.5 text-[9px] font-medium text-ink-500">
          <span
            className={`rounded px-1 py-0.5 text-[7px] font-extrabold uppercase tracking-wide ${
              bill.timing === 'weekly'
                ? 'bg-gold/10 text-gold-soft'
                : 'bg-indigo/10 text-indigo-soft'
            }`}
          >
            {getTimingLabel(bill.timing)}
          </span>
          <span className={`font-bold ${over ? 'text-coral-soft' : 'text-emerald-soft'}`}>
            {over
              ? `Lewat ${formatRupiah(Math.abs(remaining))}`
              : `Sisa ${formatRupiah(remaining)}`}
          </span>
          {bill.dayMode && envelope?.dayCount > 0 && (
            <span className="rounded bg-emerald/10 px-1 py-0.5 text-[7px] font-extrabold uppercase tracking-wide text-emerald-soft">
              {envelope.dayCount} hari · {formatRupiah(envelope.dailyAmount)}/hari
            </span>
          )}
          <span className="min-w-0 truncate">{paid ? 'Sudah dibayar' : bill.note}</span>
        </span>
        <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-white/[0.055]">
          <span
            className={`block h-full rounded-full transition-all ${
              over ? 'bg-coral' : paid ? 'bg-emerald' : 'bg-indigo'
            }`}
            style={{ width: `${progress}%` }}
          />
        </span>
      </span>
      <span className="shrink-0 text-right">
        <span
          className={`font-tabular block text-[11px] font-extrabold ${
            paid ? 'text-ink-500' : 'text-ink-100'
          }`}
        >
          {formatRupiah(bill.amount)}
        </span>
        <span
          className={`mt-1 inline-block text-[8px] font-bold uppercase tracking-wide ${
            paid ? 'text-emerald' : 'text-ink-600'
          }`}
        >
          {paid ? 'Lunas' : 'Belum'}
        </span>
      </span>
    </button>
  )
}

function CategoryLocked({ savings, onNavigate }) {
  const progress = Math.min(100, (savings / 500_000) * 100)
  return (
    <section className="card relative h-full overflow-hidden p-5">
      <div className="pointer-events-none absolute -right-12 -top-14 h-40 w-40 rounded-full bg-indigo/[0.08] blur-2xl" />
      <div className="relative">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow">Insight terkunci</p>
            <h3 className="mt-1.5 text-sm font-bold text-white">Ringkasan Kategori Boros</h3>
          </div>
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-ink-500">
            <LockKeyhole className="h-4 w-4" />
          </span>
        </div>
        <div className="mt-4 rounded-2xl border border-dashed border-indigo/20 bg-indigo/[0.03] px-4 py-5 text-center">
          <span className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-indigo/20 bg-indigo/10 text-indigo-soft">
            <LockKeyhole className="h-[18px] w-[18px]" />
          </span>
          <p className="mt-3 text-[11px] font-bold text-ink-100">Level 2 reward</p>
          <p className="mx-auto mt-1 max-w-[220px] text-[9px] leading-relaxed text-ink-500">
            Capai saldo Path Rp 500.000 untuk melihat kategori mana yang paling banyak menguras uangmu.
          </p>
        </div>
        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-[9px] font-semibold">
            <span className="text-ink-500">Progres level</span>
            <span className="font-tabular text-indigo-soft">{Math.round(progress)}%</span>
          </div>
          <ProgressBar value={progress} tone="indigo" height="h-1.5" />
          <div className="mt-2 flex items-center justify-between text-[9px] text-ink-500">
            <span>{formatRupiah(savings)}</span>
            <span>{formatRupiah(Math.max(0, 500_000 - savings))} lagi</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('path')}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-indigo/15 bg-indigo/[0.06] py-2.5 text-[10px] font-bold text-indigo-soft transition hover:border-indigo/30 hover:bg-indigo/10"
        >
          Buka Savings Path
          <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </section>
  )
}

function CategoryBreakdown({ transactions, totalExpense, envelopeIndex }) {
  const categories = useMemo(() => {
    const totals = {}
    transactions
      .filter((transaction) => transaction.type === 'expense')
      .forEach((transaction) => {
        totals[transaction.category] = (totals[transaction.category] || 0) + transaction.amount
      })
    return Object.entries(totals)
      .map(([name, amount]) => {
        const envelope = matchEnvelope(envelopeIndex, { type: 'expense', category: name })
        return {
          name,
          amount,
          percent: totalExpense ? (amount / totalExpense) * 100 : 0,
          meta: envelope
            ? { icon: envelope.icon, color: envelope.color, bg: envelope.bg }
            : EXPENSE_META[name] || EXPENSE_META.Wishlist,
        }
      })
      .sort((a, b) => b.amount - a.amount)
  }, [transactions, totalExpense, envelopeIndex])

  return (
    <section className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="eyebrow">Ke mana perginya?</p>
          <h3 className="mt-1.5 text-sm font-bold text-white">Kategori pengeluaran</h3>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-xl bg-coral/[0.08] text-coral-soft">
          <TrendingDown className="h-4 w-4" />
        </span>
      </div>

      {categories.length === 0 ? (
        <div className="mt-4">
          <EmptyState
            icon={Filter}
            title="Belum ada data"
            description="Kategori akan muncul otomatis setelah kamu mencatat pengeluaran."
            compact
          />
        </div>
      ) : (
        <>
          <div className="mt-5 flex h-2.5 gap-1 overflow-hidden rounded-full bg-white/[0.05]">
            {categories.map((category) => (
              <span
                key={category.name}
                className="h-full rounded-full transition-all"
                style={{
                  width: `${Math.max(2, category.percent)}%`,
                  backgroundColor: category.meta.color,
                }}
              />
            ))}
          </div>
          <div className="mt-4 space-y-3">
            {categories.slice(0, 5).map((category) => {
              const Icon = category.meta.icon
              return (
                <div key={category.name} className="flex items-center gap-2.5">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                    style={{ backgroundColor: category.meta.bg, color: category.meta.color }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[10px] font-semibold text-ink-300">{category.name}</p>
                      <p className="font-tabular shrink-0 text-[10px] font-bold text-ink-100">
                        {formatRupiah(category.amount)}
                      </p>
                    </div>
                    <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/[0.055]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${category.percent}%`,
                          backgroundColor: category.meta.color,
                          opacity: 0.8,
                        }}
                      />
                    </div>
                  </div>
                  <span className="font-tabular w-8 text-right text-[8px] font-semibold text-ink-500">
                    {Math.round(category.percent)}%
                  </span>
                </div>
              )
            })}
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-white/[0.055] pt-3.5">
            <span className="text-[9.5px] font-medium text-ink-500">Total pengeluaran siklus ini</span>
            <span className="font-tabular text-[11px] font-extrabold text-coral-soft">
              {formatRupiah(totalExpense)}
            </span>
          </div>
        </>
      )}
    </section>
  )
}

export function History({
  state,
  finance,
  onToggleBill,
  onEditPayday,
  onEditTransaction,
  onNavigate,
}) {
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const categoryUnlocked = state.savings >= 500_000

  const cycleTransactions = useMemo(
    () =>
      state.transactions.filter(
        (transaction) => new Date(transaction.date).getTime() >= state.cycleStartedAt,
      ),
    [state.transactions, state.cycleStartedAt],
  )

  const totalExpense = useMemo(
    () =>
      cycleTransactions
        .filter((transaction) => transaction.type === 'expense')
        .reduce((sum, transaction) => sum + transaction.amount, 0),
    [cycleTransactions],
  )

  const bills = state.plan.fixedBills.filter((bill) => bill.amount > 0)
  const paidBills = bills.filter(
    (bill) => state.fixedBills.find((item) => item.id === bill.id)?.paid,
  ).length
  const billEnvelopes = finance.cycleEnvelopes.filter((envelope) => envelope.kind === 'bill')
  const spentAmount = billEnvelopes.reduce((sum, envelope) => sum + envelope.spent, 0)
  const fixedTotal = finance.splitTotals.fixedTotal
  const fixedProgress = fixedTotal ? Math.min(100, (spentAmount / fixedTotal) * 100) : 0

  const filteredTransactions = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return [...state.transactions]
      .filter((transaction) => {
        if (filter !== 'all' && transaction.type !== filter) return false
        if (!normalized) return true
        return (
          transaction.title.toLowerCase().includes(normalized) ||
          transaction.category.toLowerCase().includes(normalized) ||
          (transaction.walletName || '').toLowerCase().includes(normalized) ||
          (transaction.toWalletName || '').toLowerCase().includes(normalized)
        )
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [state.transactions, filter, query])

  return (
    <div className="animate-fade-up">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Jejak uangmu</p>
          <h1 className="mt-2 font-display text-[28px] font-bold tracking-[-0.04em] text-white sm:text-[32px]">
            Riwayat & Tagihan
          </h1>
          <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-ink-400 sm:text-[13px]">
            Lihat semua yang sudah keluar, dan pastikan kewajibanmu beres lebih dulu.
          </p>
        </div>
        <button type="button" onClick={onEditPayday} className="btn-secondary h-10 px-4 text-[11px]">
          <Wallet className="h-3.5 w-3.5" />
          Atur Uang Saku
        </button>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          icon={TrendingDown}
          label="Pengeluaran siklus ini"
          value={formatRupiah(totalExpense)}
          meta={`${formatRupiah(finance.weeklySpent)} bebas minggu ini`}
          tone="coral"
        />
        <SummaryCard
          icon={ReceiptText}
          label="Tagihan pasti"
          value={bills.length ? `${paidBills}/${bills.length} lunas` : 'Belum diatur'}
          meta={`${formatRupiah(spentAmount)} terpakai`}
          tone="indigo"
        />
        <SummaryCard
          icon={PiggyBank}
          label="Tabungan Path"
          value={formatRupiah(state.savings)}
          meta="Terus bertumbuh"
          tone="emerald"
        />
        <SummaryCard
          icon={CalendarClock}
          label="Keluar hari 1"
          value={formatRupiah(finance.splitTotals.dayOneCash)}
          meta={`Tabungan + ${finance.splitTotals.itemCounts.upfront} pos langsung`}
          tone="gold"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-12">
        <section className="card p-5 sm:p-6 xl:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="eyebrow">Fixed bills</p>
              <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
                Pengeluaran pasti
              </h2>
              <p className="mt-1 text-[10px] font-medium text-ink-500">
                Centang setelah dibayar. Nominal = saldo kategori, label = waktu uang keluar.
              </p>
            </div>
            <div className="text-right">
              <p className="font-tabular text-sm font-extrabold text-white">
                {formatRupiah(spentAmount)}
              </p>
              <p className="mt-0.5 text-[9px] font-medium text-ink-500">
                terpakai dari {formatRupiah(fixedTotal)}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ProgressBar
              value={fixedProgress}
              tone={spentAmount > fixedTotal ? 'coral' : paidBills === bills.length && bills.length > 0 ? 'emerald' : 'indigo'}
              height="h-1.5"
            />
            <div className="mt-2 flex items-center justify-between text-[9px] font-semibold text-ink-500">
              <span>{Math.round(fixedProgress)}% terpakai</span>
              <span>
                {bills.length > 0 && paidBills === bills.length
                  ? 'Semua beres!'
                  : `${paidBills}/${bills.length} lunas`}
              </span>
            </div>
          </div>

          <div className="mt-5 space-y-2">
            {bills.length === 0 && (
              <p className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.018] px-4 py-6 text-center text-[10px] leading-relaxed text-ink-500">
                Belum ada tagihan pasti. Tambahkan posnya lewat Atur Uang Saku.
              </p>
            )}
            {bills.map((bill) => (
              <FixedBillRow
                key={bill.id}
                bill={bill}
                paid={state.fixedBills.find((item) => item.id === bill.id)?.paid}
                envelope={finance.cycleEnvelopes.find((item) => item.id === bill.id)}
                onToggle={onToggleBill}
              />
            ))}
          </div>

          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-indigo/12 bg-indigo/[0.04] px-3.5 py-3">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-soft" />
            <p className="text-[9px] leading-relaxed text-ink-500">
              Nominal tiap pos adalah <span className="font-bold text-ink-300">saldo kategori</span>.
              Transaksi di kategori itu memotong saldonya sendiri, jadi{' '}
              <span className="font-bold text-gold-soft">jatah bebas mingguan</span> tetap utuh
              untuk kebutuhan lain. Pos <span className="font-bold text-indigo-soft">Hari 1</span>{' '}
              dipotong di awal bulan, pos{' '}
              <span className="font-bold text-gold-soft">Mingguan</span> dibagi otomatis ke jatah
              tiap minggu.
            </p>
          </div>
        </section>

        <div className="xl:col-span-5">
          {categoryUnlocked ? (
            <CategoryBreakdown
              transactions={cycleTransactions}
              totalExpense={totalExpense}
              envelopeIndex={finance.envelopeIndex}
            />
          ) : (
            <CategoryLocked savings={state.savings} onNavigate={onNavigate} />
          )}
        </div>
      </div>

      <section className="card mt-4 overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-white/[0.055] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="eyebrow">Semua transaksi</p>
            <h2 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
              Buku catatanmu
            </h2>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-500" />
              <input
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari transaksi..."
                className="h-9 w-full rounded-xl border border-white/[0.07] bg-[#0E1626] pl-9 pr-3 text-[10.5px] font-medium text-white outline-none transition placeholder:text-ink-600 focus:border-emerald/30 sm:w-44"
              />
            </div>
            <div className="flex rounded-xl border border-white/[0.06] bg-[#0E1626] p-1">
              {FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFilter(item.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[9.5px] font-bold transition ${
                    filter === item.id
                      ? 'bg-white/[0.08] text-white shadow-sm'
                      : 'text-ink-500 hover:text-ink-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={ReceiptText}
              title={query ? 'Transaksi tidak ditemukan' : 'Belum ada transaksi'}
              description={
                query
                  ? 'Coba kata kunci lain atau ubah filter.'
                  : 'Catat pengeluaran dari Dashboard dan riwayatnya akan muncul di sini.'
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-white/[0.045]">
            {filteredTransactions.map((transaction) => {
              const meta = EXPENSE_META[transaction.category] || EXPENSE_META.Wishlist
              const isSaving = transaction.type === 'savings'
              const isTransfer = transaction.type === 'transfer'
              const envelope =
                isSaving || isTransfer
                  ? null
                  : matchEnvelope(finance.envelopeIndex, transaction)
              const visual = envelope
                ? { icon: envelope.icon, color: envelope.color, bg: envelope.bg }
                : meta
              const Icon = visual?.icon || ReceiptText
              return (
                <div
                  key={transaction.id}
                  className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-white/[0.018]"
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-white/[0.05]"
                    style={{ backgroundColor: visual?.bg, color: visual?.color }}
                  >
                    {isSaving ? <PiggyBank className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[11.5px] font-bold text-ink-100">{transaction.title}</p>
                      {isSaving && (
                        <span className="rounded bg-emerald/10 px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wide text-emerald-soft">
                          Tabungan
                        </span>
                      )}
                      {isTransfer && (
                        <span className="rounded bg-indigo/10 px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wide text-indigo-soft">
                          Transfer
                        </span>
                      )}
                      {!isSaving && !isTransfer && (
                        <span
                          className="rounded px-1.5 py-0.5 text-[7px] font-extrabold uppercase tracking-wide"
                          style={
                            envelope
                              ? { backgroundColor: envelope.bg, color: envelope.color }
                              : undefined
                          }
                        >
                          <span className={envelope ? undefined : 'text-ink-500'}>
                            {envelope ? envelope.name : 'Jatah bebas'}
                          </span>
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[9.5px] font-medium text-ink-500">
                      {isTransfer
                        ? `${transaction.walletName} → ${transaction.toWalletName}`
                        : transaction.category}
                      {!isTransfer && transaction.walletName
                        ? ` · ${transaction.walletName}`
                        : ''}{' '}
                      · {formatShortDate(transaction.date)} · {formatTime(transaction.date)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    {isSaving ? (
                      <ArrowDownLeft className="h-3.5 w-3.5 text-emerald" />
                    ) : isTransfer ? (
                      <ArrowLeftRight className="h-3.5 w-3.5 text-indigo" />
                    ) : (
                      <ArrowUpRight className="h-3.5 w-3.5 text-ink-600" />
                    )}
                    <p
                      className={`font-tabular text-[11px] font-extrabold ${
                        isSaving
                          ? 'text-emerald-soft'
                          : isTransfer
                            ? 'text-indigo-soft'
                            : 'text-ink-100'
                      }`}
                    >
                      {isSaving ? '+' : isTransfer ? '' : '−'}
                      {formatRupiah(transaction.amount)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onEditTransaction(transaction)}
                      aria-label={`Edit ${transaction.title}`}
                      className="grid h-7 w-7 place-items-center rounded-lg text-ink-500 transition hover:bg-white/[0.06] hover:text-white"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
