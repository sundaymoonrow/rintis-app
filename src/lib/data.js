import {
  ArrowLeftRight,
  Banknote,
  Bike,
  BookOpen,
  Bus,
  Coins,
  Coffee,
  GraduationCap,
  Home,
  Landmark,
  PiggyBank,
  ReceiptText,
  ShieldCheck,
  Signal,
  Smartphone,
  Sparkles,
  TrendingUp,
  Trophy,
  Utensils,
  Wifi,
} from 'lucide-react'

export const STORAGE_KEY = 'rintis-app-v1'
export const DEFAULT_ALLOWANCE = 1_200_000
export const MIN_ALLOWANCE = 100_000
export const COOLDOWN_MS = 48 * 60 * 60 * 1000

export const BILL_ICONS = [
  { key: 'utensils', icon: Utensils },
  { key: 'bike', icon: Bike },
  { key: 'signal', icon: Signal },
  { key: 'book', icon: BookOpen },
  { key: 'bus', icon: Bus },
  { key: 'home', icon: Home },
  { key: 'wifi', icon: Wifi },
  { key: 'phone', icon: Smartphone },
  { key: 'coffee', icon: Coffee },
  { key: 'banknote', icon: Banknote },
]

export const BILL_TINTS = ['emerald', 'indigo', 'gold', 'coral']
export const POCKET_COLORS = ['#38BDF8', '#A78BFA', '#FB7185', '#FBBF24']
export const WALLET_COLORS = ['#60A5FA', '#2DD4BF', '#FBBF24', '#A78BFA', '#FB7185', '#34D399']

export const WALLET_TYPES = [
  { key: 'bank', label: 'Bank', icon: Landmark },
  { key: 'cash', label: 'Cash', icon: Banknote },
  { key: 'ewallet', label: 'E-wallet', icon: Smartphone },
]

export const getWalletIcon = (key) =>
  WALLET_TYPES.find((option) => option.key === key)?.icon || Landmark

export const getWalletTypeLabel = (key) =>
  WALLET_TYPES.find((option) => option.key === key)?.label || 'Bank'

export const DEFAULT_WALLETS = [
  { id: 'wallet-bca', name: 'BCA', type: 'bank', color: '#60A5FA', balance: 0 },
  { id: 'wallet-bri', name: 'BRI', type: 'bank', color: '#2DD4BF', balance: 0 },
  { id: 'wallet-cash', name: 'Uang Cash', type: 'cash', color: '#FBBF24', balance: 0 },
]

export const createDefaultWallets = () => DEFAULT_WALLETS.map((wallet) => ({ ...wallet }))

// Wallets are the real money you hold, so balances are allowed to go negative
// when an expense is logged before the user corrects the starting balance.
export const normalizeWallets = (wallets) => {
  const source = Array.isArray(wallets) ? wallets : []
  const list = source.length ? source : DEFAULT_WALLETS
  return list.slice(0, 8).map((wallet, index) => ({
    id: String(wallet?.id || `wallet-${index + 1}`),
    name: String(wallet?.name || '').trim().slice(0, 24) || `Wallet ${index + 1}`,
    type: WALLET_TYPES.some((option) => option.key === wallet?.type)
      ? wallet.type
      : 'bank',
    color: /^#[0-9a-f]{6}$/i.test(String(wallet?.color || ''))
      ? wallet.color
      : WALLET_COLORS[index % WALLET_COLORS.length],
    balance: Math.round(Number(wallet?.balance) || 0),
  }))
}

export const getWalletTotal = (wallets) =>
  normalizeWallets(wallets).reduce((total, wallet) => total + wallet.balance, 0)

export const DEFAULT_DAY_WEEKDAYS = [1, 2, 3, 4, 5]

export const WEEKDAY_LABELS = [
  { value: 1, short: 'Sen', label: 'Senin' },
  { value: 2, short: 'Sel', label: 'Selasa' },
  { value: 3, short: 'Rab', label: 'Rabu' },
  { value: 4, short: 'Kam', label: 'Kamis' },
  { value: 5, short: 'Jum', label: 'Jumat' },
  { value: 6, short: 'Sab', label: 'Sabtu' },
  { value: 0, short: 'Min', label: 'Minggu' },
]

export const normalizeWeekdays = (value) => {
  if (!Array.isArray(value)) return [...DEFAULT_DAY_WEEKDAYS]
  const unique = [...new Set(value.map(Number).filter((day) => day >= 0 && day <= 6))]
  return unique.sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7))
}

export const normalizeOffDates = (value) => {
  if (!Array.isArray(value)) return []
  return [
    ...new Set(
      value
        .map((key) => String(key))
        .filter((key) => /^\d{4}-\d{2}-\d{2}$/.test(key)),
    ),
  ].slice(0, 62)
}

export const BILL_TIMINGS = [
  { key: 'upfront', label: 'Hari 1', caption: 'Dipotong langsung di awal bulan' },
  { key: 'weekly', label: 'Mingguan', caption: 'Dibagi rata ke tiap minggu' },
]

export const normalizeTiming = (value) => (value === 'weekly' ? 'weekly' : 'upfront')

export const getTimingLabel = (value) =>
  BILL_TIMINGS.find((option) => option.key === normalizeTiming(value))?.label || 'Hari 1'

export const getBillIcon = (key) =>
  BILL_ICONS.find((option) => option.key === key)?.icon || ReceiptText

export const toDateKey = (date) => {
  const current = new Date(date)
  return `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, '0')}-${String(
    current.getDate(),
  ).padStart(2, '0')}`
}

// Calendar grid starts on Monday so "hari sekolah" reads naturally for students.
export const buildMonthCalendar = (date = new Date()) => {
  const base = new Date(date)
  const year = base.getFullYear()
  const month = base.getMonth()
  const first = new Date(year, month, 1)
  const offset = (first.getDay() + 6) % 7
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells = Array.from({ length: offset }, () => null)
  for (let day = 1; day <= daysInMonth; day += 1) {
    const current = new Date(year, month, day)
    cells.push({ day, weekday: current.getDay(), key: toDateKey(current) })
  }
  return {
    year,
    month,
    daysInMonth,
    cells,
    label: new Intl.DateTimeFormat('id-ID', {
      month: 'long',
      year: 'numeric',
    }).format(first),
  }
}

export const isDayActive = (cell, weekdays = DEFAULT_DAY_WEEKDAYS, offDates = []) =>
  Boolean(cell) && weekdays.includes(cell.weekday) && !offDates.includes(cell.key)

export const countActiveDays = (
  calendar,
  weekdays = DEFAULT_DAY_WEEKDAYS,
  offDates = [],
) => calendar.cells.filter((cell) => isDayActive(cell, weekdays, offDates)).length

export const getDailyShare = (amount, count) =>
  count > 0 ? Math.round(Math.max(0, Number(amount) || 0) / count) : 0

// Example positions have empty names and nominals; placeholders only guide first-time users.
export const DEFAULT_PLAN = {
  savingsPercent: 25,
  weeksPerMonth: 4,
  fixedBills: [
    {
      id: 'school-meals',
      name: '',
      placeholder: 'mis. Makan sekolah',
      amount: 0,
      iconKey: 'utensils',
      tint: 'emerald',
      note: 'Hari sekolah',
      timing: 'weekly',
      dayMode: true,
      dayWeekdays: [1, 2, 3, 4, 5],
      dayOffDates: [],
    },
    {
      id: 'fuel',
      name: '',
      placeholder: 'mis. Bensin rutin',
      amount: 0,
      iconKey: 'bike',
      tint: 'indigo',
      note: '4x isi bensin',
      timing: 'weekly',
    },
    {
      id: 'quota',
      name: '',
      placeholder: 'mis. Kuota & iCloud',
      amount: 0,
      iconKey: 'signal',
      tint: 'gold',
      note: 'Internet bulanan',
      timing: 'upfront',
    },
  ],
  pockets: [],
}

export const DEFAULT_FIXED_TOTAL = DEFAULT_PLAN.fixedBills.reduce(
  (sum, bill) => sum + bill.amount,
  0,
)

const toAmount = (value) => Math.max(0, Math.round(Number(value) || 0))

// Keeps saved or hand-edited plans safe to render, even after an upgrade.
export const normalizePlan = (plan) => {
  const source = plan && typeof plan === 'object' ? plan : {}
  const rawBills = Array.isArray(source.fixedBills)
    ? source.fixedBills
    : DEFAULT_PLAN.fixedBills
  const rawPockets = Array.isArray(source.pockets) ? source.pockets : []

  return {
    savingsPercent: Math.min(90, Math.max(0, Number(source.savingsPercent ?? 25) || 0)),
    weeksPerMonth: Number(source.weeksPerMonth) === 5 ? 5 : 4,
    fixedBills: rawBills.map((bill, index) => ({
      id: String(bill?.id || uid()),
      name: String(bill?.name || '').slice(0, 40),
      placeholder: String(bill?.placeholder || '').slice(0, 40),
      amount: toAmount(bill?.amount),
      iconKey: BILL_ICONS.some((option) => option.key === bill?.iconKey)
        ? bill.iconKey
        : BILL_ICONS[index % BILL_ICONS.length].key,
      tint: BILL_TINTS.includes(bill?.tint)
        ? bill.tint
        : BILL_TINTS[index % BILL_TINTS.length],
      note: String(bill?.note || 'Pos buatanmu').slice(0, 60),
      timing: normalizeTiming(bill?.timing),
      dayMode: Boolean(bill?.dayMode),
      dayWeekdays: normalizeWeekdays(bill?.dayWeekdays),
      dayOffDates: normalizeOffDates(bill?.dayOffDates),
    })),
    pockets: rawPockets.map((pocket, index) => ({
      id: String(pocket?.id || uid()),
      name: String(pocket?.name || '').slice(0, 40),
      placeholder: String(pocket?.placeholder || '').slice(0, 40),
      amount: toAmount(pocket?.amount),
      color: POCKET_COLORS.includes(pocket?.color)
        ? pocket.color
        : POCKET_COLORS[index % POCKET_COLORS.length],
      timing: normalizeTiming(pocket?.timing),
      dayMode: Boolean(pocket?.dayMode),
      dayWeekdays: normalizeWeekdays(pocket?.dayWeekdays),
      dayOffDates: normalizeOffDates(pocket?.dayOffDates),
    })),
  }
}

export const createDefaultPlan = () => normalizePlan(DEFAULT_PLAN)

export const TINT_HEX = {
  emerald: '#34D399',
  indigo: '#818CF8',
  gold: '#FBBF24',
  coral: '#FB7185',
}

export const TINT_SOFT = {
  emerald: 'rgba(16,185,129,.12)',
  indigo: 'rgba(99,102,241,.14)',
  gold: 'rgba(245,158,11,.12)',
  coral: 'rgba(244,63,94,.12)',
}

export const normalizeCategoryName = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

// Every plan position is an envelope: its nominal is the balance for that category.
export const getEnvelopeList = (plan, monthDate = new Date()) => {
  const normalized = normalizePlan(plan)
  const calendar = buildMonthCalendar(monthDate)
  const dayInfo = (item) => {
    const dayCount = item.dayMode
      ? countActiveDays(calendar, item.dayWeekdays, item.dayOffDates)
      : 0
    return {
      dayMode: item.dayMode,
      dayWeekdays: item.dayWeekdays,
      dayOffDates: item.dayOffDates,
      dayCount,
      dailyAmount: item.dayMode ? getDailyShare(item.amount, dayCount) : 0,
    }
  }
  return [
    ...normalized.fixedBills
      .filter((bill) => bill.amount > 0)
      .map((bill, index) => ({
        id: bill.id,
        name: bill.name || `Pengeluaran ${index + 1}`,
        amount: bill.amount,
        timing: bill.timing,
        kind: 'bill',
        iconKey: bill.iconKey,
        icon: getBillIcon(bill.iconKey),
        color: TINT_HEX[bill.tint] || TINT_HEX.indigo,
        bg: TINT_SOFT[bill.tint] || TINT_SOFT.indigo,
        note: bill.note,
        ...dayInfo(bill),
      })),
    ...normalized.pockets
      .filter((pocket) => pocket.amount > 0)
      .map((pocket, index) => ({
        id: pocket.id,
        name: pocket.name || `Pos ${index + 1}`,
        amount: pocket.amount,
        timing: pocket.timing,
        kind: 'pocket',
        iconKey: 'coins',
        icon: Coins,
        color: pocket.color,
        bg: `${pocket.color}1F`,
        note: 'Pos tambahan',
        ...dayInfo(pocket),
      })),
  ]
}

export const buildEnvelopeIndex = (plan, monthDate = new Date()) => {
  const envelopes = getEnvelopeList(plan, monthDate)
  return {
    envelopes,
    byId: new Map(envelopes.map((envelope) => [envelope.id, envelope])),
    byName: new Map(
      envelopes.map((envelope) => [normalizeCategoryName(envelope.name), envelope]),
    ),
  }
}

export const matchEnvelope = (index, transaction) => {
  if (!index || !transaction || transaction.type !== 'expense') return null
  if (transaction.envelopeId) {
    const direct = index.byId.get(transaction.envelopeId)
    if (direct) return direct
  }
  return index.byName.get(normalizeCategoryName(transaction.category)) || null
}

export const summarizeEnvelopes = (index, transactions, since = 0) => {
  if (!index) return []
  const spentById = new Map()
  transactions.forEach((transaction) => {
    if (new Date(transaction.date).getTime() < since) return
    const envelope = matchEnvelope(index, transaction)
    if (!envelope) return
    spentById.set(envelope.id, (spentById.get(envelope.id) || 0) + transaction.amount)
  })
  return index.envelopes.map((envelope) => {
    const spent = spentById.get(envelope.id) || 0
    const remaining = envelope.amount - spent
    return {
      ...envelope,
      spent,
      remaining,
      dailyRemaining:
        envelope.dayMode && envelope.dayCount > 0
          ? Math.round(remaining / envelope.dayCount)
          : 0,
      over: remaining < 0,
      progress:
        envelope.amount > 0
          ? Math.min(100, (spent / envelope.amount) * 100)
          : spent > 0
            ? 100
            : 0,
    }
  })
}

export const LEVELS = [
  {
    id: 1,
    name: 'The Survivor',
    target: 250_000,
    unlock: 'Badge Disiplin',
    description: 'Kamu mulai. Menyisihkan uang pertama adalah langkah paling berat.',
    icon: ShieldCheck,
    accent: 'emerald',
  },
  {
    id: 2,
    name: 'Safety Net Builder',
    target: 500_000,
    unlock: 'Ringkasan Kategori Boros',
    description: 'Jaring pengaman pertamamu mulai terbentuk. Terus konsisten.',
    icon: PiggyBank,
    accent: 'emerald',
  },
  {
    id: 3,
    name: 'Emergency Shield',
    target: 1_000_000,
    unlock: 'Tab Investasi Reksadana Pasar Uang',
    description: 'Dana darurat aman. Sekarang kamu siap mengenal investasi.',
    icon: ShieldCheck,
    accent: 'indigo',
  },
  {
    id: 4,
    name: 'First Investor',
    target: 1_500_000,
    unlock: 'Simulasi Compound Interest',
    description: 'Uangmu mulai bekerja. Lihat bagaimana waktu melipatgandakannya.',
    icon: TrendingUp,
    accent: 'indigo',
  },
  {
    id: 5,
    name: 'Index Explorer',
    target: 2_500_000,
    unlock: 'Mode Reksadana Indeks & Saham',
    description: 'Kamu siap menjelajah pasar yang lebih luas dengan risiko terukur.',
    icon: Trophy,
    accent: 'gold',
  },
]

export const QUICK_CATEGORIES = [
  {
    id: 'school-meal',
    name: 'Makan Sekolah',
    short: 'Makan',
    icon: Utensils,
    color: '#34D399',
    bg: 'rgba(16,185,129,.12)',
  },
  {
    id: 'snack',
    name: 'Jajan/Kopi',
    short: 'Jajan',
    icon: Coffee,
    color: '#FBBF24',
    bg: 'rgba(245,158,11,.12)',
  },
  {
    id: 'extra-fuel',
    name: 'Bensin Ekstra',
    short: 'Bensin',
    icon: Bike,
    color: '#818CF8',
    bg: 'rgba(99,102,241,.14)',
  },
  {
    id: 'school-needs',
    name: 'Kebutuhan Sekolah',
    short: 'Sekolah',
    icon: BookOpen,
    color: '#FB7185',
    bg: 'rgba(244,63,94,.12)',
  },
]

export const EXPENSE_META = {
  'Makan Sekolah': {
    icon: Utensils,
    color: '#34D399',
    bg: 'rgba(16,185,129,.12)',
  },
  'Jajan/Kopi': {
    icon: Coffee,
    color: '#FBBF24',
    bg: 'rgba(245,158,11,.12)',
  },
  'Bensin Ekstra': {
    icon: Bike,
    color: '#818CF8',
    bg: 'rgba(99,102,241,.14)',
  },
  'Kebutuhan Sekolah': {
    icon: BookOpen,
    color: '#FB7185',
    bg: 'rgba(244,63,94,.12)',
  },
  Wishlist: {
    icon: Sparkles,
    color: '#FBBF24',
    bg: 'rgba(245,158,11,.12)',
  },
  Bonus: {
    icon: PiggyBank,
    color: '#34D399',
    bg: 'rgba(16,185,129,.12)',
  },
  'Tagihan tetap': {
    icon: ReceiptText,
    color: '#818CF8',
    bg: 'rgba(99,102,241,.14)',
  },
  Transfer: {
    icon: ArrowLeftRight,
    color: '#818CF8',
    bg: 'rgba(99,102,241,.14)',
  },
}

export const formatRupiah = (value) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)

export const formatNumber = (value) =>
  new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(Number(value) || 0)

export const compactRupiah = (value) => {
  const amount = Number(value) || 0
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toLocaleString('id-ID', {
      maximumFractionDigits: 1,
    })} jt`
  }
  if (amount >= 1_000) {
    return `Rp ${(amount / 1_000).toLocaleString('id-ID', {
      maximumFractionDigits: 0,
    })}rb`
  }
  return formatRupiah(amount)
}

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

export const getSplit = (allowance, plan) => {
  const income = Math.max(0, Number(allowance) || 0)
  const normalized = normalizePlan(plan)
  const savings = Math.min(
    income,
    Math.round((income * normalized.savingsPercent) / 100 / 1000) * 1000,
  )
  const fixedBills = normalized.fixedBills
  const pockets = normalized.pockets
  const fixedTotal = fixedBills.reduce((sum, bill) => sum + bill.amount, 0)
  const pocketTotal = pockets.reduce((sum, pocket) => sum + pocket.amount, 0)
  const allocated = savings + fixedTotal + pocketTotal
  const variable = Math.max(0, income - allocated)

  // Timing decides when money must be ready: day 1 or spread across the weeks.
  const upfrontBills = fixedBills.filter(
    (bill) => bill.amount > 0 && bill.timing !== 'weekly',
  )
  const weeklyBills = fixedBills.filter(
    (bill) => bill.amount > 0 && bill.timing === 'weekly',
  )
  const upfrontPockets = pockets.filter(
    (pocket) => pocket.amount > 0 && pocket.timing !== 'weekly',
  )
  const weeklyPockets = pockets.filter(
    (pocket) => pocket.amount > 0 && pocket.timing === 'weekly',
  )
  const sum = (items) => items.reduce((total, item) => total + item.amount, 0)
  const upfrontBillsTotal = sum(upfrontBills)
  const upfrontPocketsTotal = sum(upfrontPockets)
  const upfrontTotal = upfrontBillsTotal + upfrontPocketsTotal
  const weeklyPlanned = sum(weeklyBills) + sum(weeklyPockets)
  const dayOneCash = savings + upfrontTotal
  const availableForWeeks = Math.max(0, income - dayOneCash)
  const weeklyAllowance = Math.round(availableForWeeks / normalized.weeksPerMonth)
  const weeklyPlannedPerWeek = Math.round(weeklyPlanned / normalized.weeksPerMonth)
  const weekly = Math.max(0, weeklyAllowance - weeklyPlannedPerWeek)

  return {
    allowance: income,
    savings,
    fixedTotal,
    pocketTotal,
    variable,
    weekly,
    weeklyAllowance,
    weeklyFree: weekly,
    weeklyPlanned,
    weeklyPlannedPerWeek,
    upfrontTotal,
    upfrontBillsTotal,
    upfrontPocketsTotal,
    upfrontBills,
    weeklyBills,
    upfrontPockets,
    weeklyPockets,
    dayOneCash,
    availableForWeeks,
    itemCounts: {
      upfront: upfrontBills.length + upfrontPockets.length,
      weekly: weeklyBills.length + weeklyPockets.length,
    },
    weeksPerMonth: normalized.weeksPerMonth,
    fixedBills,
    pockets,
    plan: normalized,
    allocated,
    overBudget: allocated > income,
    percentages: {
      savings: income ? (savings / income) * 100 : 0,
      fixed: income ? (fixedTotal / income) * 100 : 0,
      pockets: income ? (pocketTotal / income) * 100 : 0,
      variable: income ? (variable / income) * 100 : 0,
    },
  }
}

export const startOfWeek = (date = new Date()) => {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const day = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - day)
  return d
}

export const getWeekInfo = (date = new Date()) => {
  const start = startOfWeek(date)
  const end = new Date(start)
  end.setDate(end.getDate() + 7)
  const dayIndex = (new Date(date).getDay() + 6) % 7
  return {
    start,
    end,
    dayIndex,
    daysLeft: 7 - dayIndex,
    weekNumber: Math.ceil(
      ((start - new Date(start.getFullYear(), 0, 1)) / 86_400_000 + 1) / 7,
    ),
  }
}

export const getLevelOverview = (balance) => {
  const achieved = LEVELS.filter((level) => balance >= level.target)
  const next = LEVELS.find((level) => balance < level.target) || null
  const current = next || LEVELS[LEVELS.length - 1]
  const previousTarget = achieved.length ? achieved[achieved.length - 1].target : 0
  const progress = next
    ? clamp(((balance - previousTarget) / (next.target - previousTarget)) * 100, 0, 100)
    : 100
  const totalProgress = clamp((balance / LEVELS[LEVELS.length - 1].target) * 100, 0, 100)
  return {
    achieved,
    achievedCount: achieved.length,
    next,
    current,
    progress,
    totalProgress,
    levelNumber: next ? next.id : LEVELS[LEVELS.length - 1].id,
    completed: !next,
    remainingToNext: next ? Math.max(0, next.target - balance) : 0,
  }
}

export const getTone = (percent) => {
  if (percent >= 90) return 'coral'
  if (percent >= 65) return 'gold'
  return 'emerald'
}

export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const createDefaultState = () => {
  const plan = createDefaultPlan()
  const wallets = createDefaultWallets()
  return {
    version: 5,
    onboardingDone: false,
    allowance: DEFAULT_ALLOWANCE,
    savings: 300_000,
    plan,
    wallets,
    paydayWalletId: wallets[0].id,
    fixedBills: plan.fixedBills.map((bill) => ({ id: bill.id, paid: false })),
    transactions: [],
    wishlist: [],
    cycleStartedAt: Date.now(),
    createdAt: Date.now(),
  }
}

export const CATEGORY_TINTS = {
  emerald: {
    text: 'text-emerald-soft',
    border: 'border-emerald/20',
    bg: 'bg-emerald/10',
    solid: 'bg-emerald',
  },
  indigo: {
    text: 'text-indigo-soft',
    border: 'border-indigo/20',
    bg: 'bg-indigo/10',
    solid: 'bg-indigo',
  },
  gold: {
    text: 'text-gold-soft',
    border: 'border-gold/20',
    bg: 'bg-gold/10',
    solid: 'bg-gold',
  },
  coral: {
    text: 'text-coral-soft',
    border: 'border-coral/20',
    bg: 'bg-coral/10',
    solid: 'bg-coral',
  },
}

export const getGreeting = (date = new Date()) => {
  const hour = date.getHours()
  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 19) return 'Selamat sore'
  return 'Selamat malam'
}

export const formatLongDate = (date = new Date()) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
        year: 'numeric',
  }).format(date)

export const formatShortDate = (date) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(date))

export const formatTime = (date) =>
  new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))

export const formatCountdown = (ms) => {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor((total % 3600) / 60)
  const seconds = total % 60
  return {
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
    done: total <= 0,
  }
}

export const investmentUnlocked = (savings) => savings >= 1_000_000
export const compoundUnlocked = (savings) => savings >= 1_500_000
export const marketsUnlocked = (savings) => savings >= 2_500_000

export const BADGES = [
  { id: 'discipline', name: 'Disiplin', icon: ShieldCheck, threshold: 250_000 },
  { id: 'saver', name: 'Penabung', icon: PiggyBank, threshold: 500_000 },
  { id: 'guardian', name: 'Pelindung', icon: Banknote, threshold: 1_000_000 },
  { id: 'investor', name: 'Investor', icon: TrendingUp, threshold: 1_500_000 },
  { id: 'explorer', name: 'Penjelajah', icon: GraduationCap, threshold: 2_500_000 },
]
