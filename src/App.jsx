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
  getWeekInfo,
  matchEnvelope,
  normalizePlan,
  summarizeEnvelopes,
  uid,
} from './lib/data'
import { NAV_ITEMS, Sidebar, MobileHeader, BottomNav } from './components/Layout'
import { PaydayPlanner } from './components/PaydayPlanner'
import { BonusModal, LevelUpModal } from './components/Modals'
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
    const paidSource = Array.isArray(saved.fixedBills) ? saved.fixedBills : []
    return {
      ...defaults,
      ...saved,
      version: 4,
      plan,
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

  const applyPayday = ({ amount, plan }) => {
    const nextPlan = normalizePlan(plan)
    const nextSplit = getSplit(amount, nextPlan)
    const isFirstPlan = !state.onboardingDone
    const now = Date.now()
    setState((previous) => ({
      ...previous,
      onboardingDone: true,
      allowance: amount,
      plan: nextPlan,
      savings: isFirstPlan ? nextSplit.savings : previous.savings,
      fixedBills: nextPlan.fixedBills.map((bill) => ({ id: bill.id, paid: false })),
      cycleStartedAt: now,
    }))
    setPaydayOpen(false)
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    notify(
      isFirstPlan
        ? `Rencana aktif. ${formatRupiah(nextSplit.savings)} masuk Path, ${formatRupiah(
            nextSplit.dayOneCash,
          )} keluar di hari pertama.`
        : `Rencana diperbarui. ${formatRupiah(
            nextSplit.dayOneCash,
          )} disiapkan di hari pertama, sisanya dibagi ${nextSplit.weeksPerMonth} minggu.`,
    )
  }

  const logExpense = ({ amount, category, envelopeId = null, note }) => {
    const envelope = envelopeId
      ? finance.cycleEnvelopes.find((item) => item.id === envelopeId)
      : null
    const remainingAfter = envelope ? envelope.remaining - amount : null
    const freeOverspend = !envelope && amount > finance.safeToSpend
    const transaction = {
      id: uid(),
      type: 'expense',
      title: note || category,
      category,
      envelopeId: envelope ? envelope.id : null,
      amount,
      date: new Date().toISOString(),
    }
    setState((previous) => ({
      ...previous,
      transactions: [transaction, ...previous.transactions],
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
    } else {
      notify(`${formatRupiah(amount)} tercatat di ${category}.`)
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
    const transaction = {
      id: uid(),
      type: 'expense',
      title: `Beli ${item.name}`,
      category: 'Wishlist',
      amount: item.price,
      date: new Date().toISOString(),
    }
    setState((previous) => ({
      ...previous,
      wishlist: previous.wishlist.filter((wish) => wish.id !== item.id),
      transactions: [transaction, ...previous.transactions],
    }))
    notify(`Selamat! ${item.name} resmi jadi milikmu.`, 'success')
  }

  const savingsOverview = useMemo(() => getLevelOverview(state.savings), [state.savings])

  const pages = {
    dashboard: (
      <Dashboard
        state={state}
        finance={finance}
        onLogExpense={logExpense}
        onToggleBill={toggleBill}
        onOpenBonus={() => setBonusOpen(true)}
        onEditPayday={() => setPaydayOpen(true)}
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
          isOpen
          onConfirm={applyPayday}
        />
      )}

      {state.onboardingDone && (
        <PaydayPlanner
          mode="reset"
          initialAllowance={state.allowance}
          initialPlan={state.plan}
          isOpen={paydayOpen}
          onConfirm={applyPayday}
          onClose={() => setPaydayOpen(false)}
        />
      )}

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
