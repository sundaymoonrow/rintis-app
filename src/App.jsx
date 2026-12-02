import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  COOLDOWN_MS,
  LEVELS,
  STORAGE_KEY,
  buildEnvelopeIndex,
  createDefaultState,
  formatRupiah,
  getLevelOverview,
  getSplit,
  getTone,
  getWalletTotal,
  getWeekInfo,
  matchEnvelope,
  normalizePlan,
  normalizeWallets,
  summarizeEnvelopes,
  uid,
} from './lib/data'
import { NAV_ITEMS, Sidebar, MobileHeader, BottomNav } from './components/Layout'
import { PaydayPlanner } from './components/PaydayPlanner'
import { BonusModal, LevelUpModal, PaydayIncomeModal, TransferModal } from './components/Modals'
import { Toast } from './components/ui'
import { Dashboard } from './pages/Dashboard'
import { SavingsPath } from './pages/SavingsPath'
import { History } from './pages/History'
import { WishlistInvest } from './pages/WishlistInvest'

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const saved = JSON.parse(raw)
    const defaults = createDefaultState()
    const plan = normalizePlan(saved.plan || defaults.plan)
    const wallets = normalizeWallets(saved.wallets ?? defaults.wallets)
    const paydayWalletId = wallets.some((wallet) => wallet.id === saved.paydayWalletId)
      ? saved.paydayWalletId
      : wallets[0].id
    const paidSource = Array.isArray(saved.fixedBills) ? saved.fixedBills : []
    return {
      ...defaults,
      ...saved,
      version: 5,
      plan,
      wallets,
      paydayWalletId,
      fixedBills: plan.fixedBills.map((bill) => ({
        id: bill.id,
        paid: Boolean(paidSource.find((item) => item.id === bill.id)?.paid),
      })),
      transactions: Array.isArray(saved.transactions) ? saved.transactions : [],
      wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
    }
  } catch {
    return createDefaultState()
  }
}

const getInitialTab = () => {
  const hash = window.location.hash.replace('#', '')
  return NAV_ITEMS.some((item) => item.id === hash) ? hash : 'dashboard'
}

export default function App() {
  const [state, setState] = useState(loadState)
  const [activeTab, setActiveTab] = useState(getInitialTab)
  const [paydayOpen, setPaydayOpen] = useState(false)
  const [incomeOpen, setIncomeOpen] = useState(false)
  const [transferOpen, setTransferOpen] = useState(false)
  const [bonusOpen, setBonusOpen] = useState(false)
  const [levelUp, setLevelUp] = useState(null)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Storage can fail in private mode; the app remains usable for this session.
    }
  }, [state])

  useEffect(() => {
    window.history.replaceState(null, '', `#${activeTab}`)
  }, [activeTab])

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current)
  }, [])

  const notify = useCallback((message, tone = 'success') => {
    window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), message, tone })
    toastTimer.current = window.setTimeout(() => setToast(null), 4000)
  }, [])

  const split = useMemo(
    () => getSplit(state.allowance, state.plan),
    [state.allowance, state.plan],
  )
  const envelopeIndex = useMemo(() => buildEnvelopeIndex(state.plan), [state.plan])
  const weekInfo = useMemo(() => getWeekInfo(), [])
  const finance = useMemo(() => {
    const windowStart = Math.max(weekInfo.start.getTime(), state.cycleStartedAt)
    let weeklySpent = 0
    let weeklyEnvelopeSpent = 0
    state.transactions.forEach((transaction) => {
      if (transaction.type !== 'expense') return
      if (new Date(transaction.date).getTime() < windowStart) return
      if (matchEnvelope(envelopeIndex, transaction)) {
        weeklyEnvelopeSpent += transaction.amount
      } else {
        weeklySpent += transaction.amount
      }
    })
    const weeklyBudget = split.weekly
    const safeToSpend = weeklyBudget - weeklySpent
    const spentPercent = weeklyBudget > 0 ? (weeklySpent / weeklyBudget) * 100 : weeklySpent > 0 ? 100 : 0
    const cycleEnvelopes = summarizeEnvelopes(
      envelopeIndex,
      state.transactions,
      state.cycleStartedAt,
    )
    const envelopeTotals = cycleEnvelopes.reduce(
      (totals, envelope) => ({
        allocated: totals.allocated + envelope.amount,
        spent: totals.spent + envelope.spent,
        remaining: totals.remaining + envelope.remaining,
      }),
      { allocated: 0, spent: 0, remaining: 0 },
    )
    return {
      weekInfo,
      weeklyBudget,
      weeklySpent,
      weeklyEnvelopeSpent,
      safeToSpend,
      spentPercent,
      tone: getTone(spentPercent),
      daysLeft: weekInfo.daysLeft,
      weekNumber: weekInfo.weekNumber,
      splitTotals: split,
      envelopeIndex,
      cycleEnvelopes,
      envelopeTotals,
    }
  }, [state.transactions, state.cycleStartedAt, split, weekInfo, envelopeIndex])

  const handleNavigate = useCallback((tab) => {
    setActiveTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const applyPayday = ({ amount, plan, wallets, paydayWalletId }) => {
    const nextPlan = normalizePlan(plan)
    const nextWallets = normalizeWallets(wallets)
    const nextSplit = getSplit(amount, nextPlan)
    const targetId = nextWallets.some((wallet) => wallet.id === paydayWalletId)
      ? paydayWalletId
      : nextWallets[0].id
    const targetWallet = nextWallets.find((wallet) => wallet.id === targetId)
    const isFirstPlan = !state.onboardingDone
    const netIncome = Math.max(0, amount - nextSplit.savings)
    const fundedWallets = isFirstPlan
      ? nextWallets.map((wallet) =>
          wallet.id === targetId
            ? { ...wallet, balance: wallet.balance + netIncome }
            : wallet,
        )
      : nextWallets
    const now = Date.now()
    setState((previous) => ({
      ...previous,
      onboardingDone: true,
      allowance: amount,
      plan: nextPlan,
      wallets: fundedWallets,
      paydayWalletId: targetId,
      savings: isFirstPlan ? nextSplit.savings : previous.savings,
      fixedBills: nextPlan.fixedBills.map((bill) => ({ id: bill.id, paid: false })),
      cycleStartedAt: now,
    }))
    setPaydayOpen(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    notify(
      isFirstPlan
        ? `Rencana aktif. ${formatRupiah(netIncome)} masuk ${targetWallet.name}, ${formatRupiah(
            nextSplit.savings,
          )} ke Path.`
        : `Rencana diperbarui. Saldo ${nextWallets.length} wallet tersimpan.`,
    )
  }

  const creditPayday = (walletId) => {
    const splitNow = getSplit(state.allowance, state.plan)
    const target =
      state.wallets.find((wallet) => wallet.id === walletId) ||
      state.wallets.find((wallet) => wallet.id === state.paydayWalletId) ||
      state.wallets[0]
    if (!target) return
    const netIncome = Math.max(0, state.allowance - splitNow.savings)
    setState((previous) => ({
      ...previous,
      wallets: normalizeWallets(
        previous.wallets.map((wallet) =>
          wallet.id === target.id
            ? { ...wallet, balance: wallet.balance + netIncome }
            : wallet,
        ),
      ),
      paydayWalletId: target.id,
      savings: previous.savings + splitNow.savings,
      fixedBills: previous.plan.fixedBills.map((bill) => ({ id: bill.id, paid: false })),
      cycleStartedAt: Date.now(),
    }))
    setIncomeOpen(false)
    notify(
      `Uang saku masuk. ${formatRupiah(netIncome)} ke ${target.name}, ${formatRupiah(
        splitNow.savings,
      )} ke Path. Siklus baru dimulai.`,
    )
  }

  const transferWallet = ({ fromWalletId, toWalletId, amount, note }) => {
    const value = Math.round(Number(amount) || 0)
    const from = state.wallets.find((wallet) => wallet.id === fromWalletId)
    const to = state.wallets.find((wallet) => wallet.id === toWalletId)
    if (!from || !to || from.id === to.id || value <= 0) {
      notify(
        'Transfer belum lengkap. Pilih dua wallet berbeda dan isi nominal positif.',
        'warning',
      )
      return
    }
    if (value > from.balance) {
      notify(
        `Saldo ${from.name} tidak cukup. Maksimal ${formatRupiah(
          Math.max(0, from.balance),
        )}.`,
        'warning',
      )
      return
    }
    const transaction = {
      id: uid(),
      type: 'transfer',
      title: note || `Transfer ${from.name} → ${to.name}`,
      category: 'Transfer',
      walletId: from.id,
      walletName: from.name,
      toWalletId: to.id,
      toWalletName: to.name,
      amount: value,
      date: new Date().toISOString(),
    }
    setState((previous) => {
      const source = previous.wallets.find((wallet) => wallet.id === from.id)
      if (!source || source.balance < value) return previous
      return {
        ...previous,
        transactions: [transaction, ...previous.transactions],
        wallets: previous.wallets.map((wallet) => {
          if (wallet.id === from.id) return { ...wallet, balance: wallet.balance - value }
          if (wallet.id === to.id) return { ...wallet, balance: wallet.balance + value }
          return wallet
        }),
      }
    })
    setTransferOpen(false)
    notify(
      `${formatRupiah(value)} pindah dari ${from.name} ke ${to.name}. ${to.name} kini ${formatRupiah(
        to.balance + value,
      )}.`,
    )
  }

  const logExpense = ({ amount, category, envelopeId = null, note, walletId }) => {
    const envelope = envelopeId
      ? finance.cycleEnvelopes.find((item) => item.id === envelopeId)
      : null
    const remainingAfter = envelope ? envelope.remaining - amount : null
    const freeOverspend = !envelope && amount > finance.safeToSpend
    const wallet =
      state.wallets.find((item) => item.id === walletId) ||
      state.wallets.find((item) => item.id === state.paydayWalletId) ||
      state.wallets[0]
    const walletAfter = wallet ? wallet.balance - amount : null
    const transaction = {
      id: uid(),
      type: 'expense',
      title: note || category,
      category,
      envelopeId: envelope ? envelope.id : null,
      walletId: wallet?.id || null,
      walletName: wallet?.name || '',
      amount,
      date: new Date().toISOString(),
    }
    setState((previous) => ({
      ...previous,
      transactions: [transaction, ...previous.transactions],
      wallets: wallet
        ? previous.wallets.map((item) =>
            item.id === wallet.id ? { ...item, balance: item.balance - amount } : item,
          )
        : previous.wallets,
    }))
    if (envelope && remainingAfter < 0) {
      notify(
        `${formatRupiah(amount)} tercatat di ${category}. Saldo pos lewat ${formatRupiah(
          Math.abs(remainingAfter),
        )}.`,
        'warning',
      )
    } else if (envelope) {
      notify(
        `${formatRupiah(amount)} tercatat di ${category}. Sisa pos ${formatRupiah(
          remainingAfter,
        )}.`,
      )
    } else if (freeOverspend) {
      notify(
        `${formatRupiah(amount)} tercatat. Jatah bebasmu lewat ${formatRupiah(amount - finance.safeToSpend)}.`,
        'warning',
      )
    } else if (wallet && walletAfter < 0) {
      notify(
        `${formatRupiah(amount)} tercatat. Saldo ${wallet.name} jadi minus ${formatRupiah(
          Math.abs(walletAfter),
        )}. Koreksi saldo lewat Atur Uang Saku.`,
        'warning',
      )
    } else {
      notify(
        `${formatRupiah(amount)} tercatat di ${category}${
          wallet ? ` · ${wallet.name}` : ''
        }.`,
      )
    }
  }

  const toggleBill = (billId) => {
    const current = state.fixedBills.find((bill) => bill.id === billId)
    const willBePaid = !current?.paid
    setState((previous) => ({
      ...previous,
      fixedBills: previous.fixedBills.map((bill) =>
        bill.id === billId ? { ...bill, paid: !bill.paid } : bill,
      ),
    }))
    const bill = state.plan.fixedBills.find((item) => item.id === billId)
    notify(
      willBePaid
        ? `${bill?.name || 'Tagihan'} ditandai lunas.`
        : `${bill?.name || 'Tagihan'} dibuka kembali.`,
      willBePaid ? 'success' : 'info',
    )
  }

  const addBonus = (amount) => {
    const previousBalance = state.savings
    const nextBalance = previousBalance + amount
    const previousOverview = getLevelOverview(previousBalance)
    const nextOverview = getLevelOverview(nextBalance)
    setState((previous) => ({
      ...previous,
      savings: previous.savings + amount,
      transactions: [
        {
          id: uid(),
          type: 'savings',
          title: 'Bonus ke Savings Path',
          category: 'Bonus',
          amount,
          date: new Date().toISOString(),
        },
        ...previous.transactions,
      ],
    }))
    setBonusOpen(false)
    if (nextOverview.achievedCount > previousOverview.achievedCount) {
      setLevelUp(LEVELS[nextOverview.achievedCount - 1])
    }
    notify(`${formatRupiah(amount)} berhasil ditambahkan ke Savings Path.`)
  }

  const addWishlist = ({ name, price }) => {
    setState((previous) => ({
      ...previous,
      wishlist: [
        {
          id: uid(),
          name,
          price,
          createdAt: Date.now(),
        },
        ...previous.wishlist,
      ],
    }))
    notify(`${name} masuk wishlist. Cooldown 48 jam dimulai.`, 'info')
  }

  const removeWishlist = (id) => {
    const item = state.wishlist.find((wish) => wish.id === id)
    setState((previous) => ({
      ...previous,
      wishlist: previous.wishlist.filter((wish) => wish.id !== id),
    }))
    notify(`${item?.name || 'Barang'} dihapus dari wishlist.`, 'info')
  }

  const simulateWishlist = (id) => {
    setState((previous) => ({
      ...previous,
      wishlist: previous.wishlist.map((item) =>
        item.id === id
          ? { ...item, createdAt: Date.now() - COOLDOWN_MS - 1000 }
          : item,
      ),
    }))
    notify('Cooldown dipercepat 48 jam. Saatnya memutuskan dengan tenang.', 'info')
  }

  const buyWishlist = (item) => {
    if (finance.safeToSpend < item.price) {
      notify('Jatah bebas mingguanmu belum cukup untuk membeli ini.', 'warning')
      return
    }
    const wallet =
      state.wallets.find((entry) => entry.id === state.paydayWalletId) || state.wallets[0]
    const transaction = {
      id: uid(),
      type: 'expense',
      title: `Beli ${item.name}`,
      category: 'Wishlist',
      walletId: wallet?.id || null,
      walletName: wallet?.name || '',
      amount: item.price,
      date: new Date().toISOString(),
    }
    setState((previous) => ({
      ...previous,
      wishlist: previous.wishlist.filter((wish) => wish.id !== item.id),
      transactions: [transaction, ...previous.transactions],
      wallets: wallet
        ? previous.wallets.map((entry) =>
            entry.id === wallet.id
              ? { ...entry, balance: entry.balance - item.price }
              : entry,
          )
        : previous.wallets,
    }))
    notify(
      `Selamat! ${item.name} resmi jadi milikmu${
        wallet ? ` · dibayar dari ${wallet.name}` : ''
      }.`,
      'success',
    )
  }

  const savingsOverview = useMemo(() => getLevelOverview(state.savings), [state.savings])
  const walletTotal = useMemo(() => getWalletTotal(state.wallets), [state.wallets])

  const pages = {
    dashboard: (
      <Dashboard
        state={state}
        finance={finance}
        wallets={state.wallets}
        paydayWalletId={state.paydayWalletId}
        onLogExpense={logExpense}
        onToggleBill={toggleBill}
        onOpenBonus={() => setBonusOpen(true)}
        onEditPayday={() => setPaydayOpen(true)}
        onPaydayIncome={() => setIncomeOpen(true)}
        onTransfer={() => setTransferOpen(true)}
        onNavigate={handleNavigate}
      />
    ),
    path: (
      <SavingsPath
        state={state}
        onOpenBonus={() => setBonusOpen(true)}
        onNavigate={handleNavigate}
      />
    ),
    history: (
      <History
        state={state}
        finance={finance}
        onToggleBill={toggleBill}
        onEditPayday={() => setPaydayOpen(true)}
        onNavigate={handleNavigate}
      />
    ),
    wishlist: (
      <WishlistInvest
        state={state}
        finance={finance}
        onAddWishlist={addWishlist}
        onRemoveWishlist={removeWishlist}
        onSimulateWishlist={simulateWishlist}
        onBuyWishlist={buyWishlist}
        onOpenBonus={() => setBonusOpen(true)}
        onNavigate={handleNavigate}
      />
    ),
  }

  return (
    <div className="min-h-screen">
      <Sidebar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        allowance={state.allowance}
        split={split}
        savings={state.savings}
        walletTotal={walletTotal}
        level={savingsOverview.levelNumber}
        onEditPayday={() => setPaydayOpen(true)}
      />
      <MobileHeader
        level={savingsOverview.levelNumber}
        onEditPayday={() => setPaydayOpen(true)}
      />

      <main className="lg:pl-[272px]">
        <div className="mx-auto w-full max-w-[1440px] px-4 pb-28 pt-6 sm:px-6 sm:pt-7 lg:px-8 lg:pb-12 lg:pt-8">
          <div key={activeTab}>{pages[activeTab]}</div>
        </div>
      </main>

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />

      {!state.onboardingDone && (
        <PaydayPlanner
          mode="onboarding"
          initialAllowance={state.allowance}
          initialPlan={state.plan}
          initialWallets={state.wallets}
          initialPaydayWalletId={state.paydayWalletId}
          isOpen
          onConfirm={applyPayday}
        />
      )}

      {state.onboardingDone && (
        <PaydayPlanner
          mode="reset"
          initialAllowance={state.allowance}
          initialPlan={state.plan}
          initialWallets={state.wallets}
          initialPaydayWalletId={state.paydayWalletId}
          isOpen={paydayOpen}
          onConfirm={applyPayday}
          onClose={() => setPaydayOpen(false)}
        />
      )}

      <PaydayIncomeModal
        open={incomeOpen}
        onClose={() => setIncomeOpen(false)}
        allowance={state.allowance}
        savings={getSplit(state.allowance, state.plan).savings}
        wallets={state.wallets}
        paydayWalletId={state.paydayWalletId}
        onConfirm={creditPayday}
      />

      <TransferModal
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        wallets={state.wallets}
        paydayWalletId={state.paydayWalletId}
        onConfirm={transferWallet}
      />

      <BonusModal
        open={bonusOpen}
        onClose={() => setBonusOpen(false)}
        savings={state.savings}
        onConfirm={addBonus}
      />

      <LevelUpModal level={levelUp} savings={state.savings} onClose={() => setLevelUp(null)} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  )
}
