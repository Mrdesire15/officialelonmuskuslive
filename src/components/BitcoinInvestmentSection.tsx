import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  BellRing,
  Bitcoin,
  Calculator,
  CalendarClock,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Pause,
  Play,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
  TrendingUp,
  Vault,
  Wallet,
} from 'lucide-react';
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AdminPaymentAccounts,
  BitcoinInvestmentRecord,
  BtcPriceAlert,
  CompanyWalletRecord,
} from '../types';
import { OFFICIAL_COMPANY_WALLETS, mergeCompanyWallets } from '../data/officialWallets';
import {
  formatBtc,
  formatUsd,
  isValidEmailAddress,
  roundBtc,
  roundUsd,
  safeFiniteNumber,
} from '../utils/safeStorage';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { WalletQRCode, WalletScanModal } from './WalletQRCode';
import { MarketSentimentMeter } from './MarketSentimentMeter';
import { ELON_ECOSYSTEM_COINS, ElonCryptoCoinsDesk } from './ElonCryptoCoinsDesk';
import { YieldProjectionStudio } from './YieldProjectionStudio';

interface BitcoinInvestmentSectionProps {
  currentBtcPrice: number;
  onAdjustBtcPrice: (nextPrice: number) => void;
  isBtcSimRunning: boolean;
  onToggleBtcSim: () => void;
  investments: BitcoinInvestmentRecord[];
  onCreateInvestment: (record: BitcoinInvestmentRecord) => boolean;
  priceAlerts: BtcPriceAlert[];
  onCreatePriceAlert: (targetPrice: number, direction: 'above' | 'below', note?: string) => void;
  onDeletePriceAlert: (alertId: string) => void;
  adminPaymentAccounts: AdminPaymentAccounts;
  currentUser: MemberAccountSnapshot | null;
  memberWalletBalance: number;
  defaultReferralCode: string;
  commissionPercent: number;
  onOpenAuthModal: (tab?: 'register' | 'signin') => void;
  onOpenInbox: () => void;
  onOpenShares: () => void;
}

type BtcTimeframe = '15m' | '1H' | '4H' | '1D' | '1W' | '1Y' | 'ALL';
type ChartViewMode = 'area' | 'ma';
type PlanType = 'spot' | 'dca' | 'vault';
type OrderMode = 'market' | 'limit';
type PaymentMethod = 'btc_wallet' | 'member_wallet' | 'wire';

interface BtcChartPoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  ma7: number;
  ma25: number;
  volumeBtc: number;
  isUp: boolean;
}

const TIMEFRAMES: BtcTimeframe[] = ['15m', '1H', '4H', '1D', '1W', '1Y', 'ALL'];

const BASE_SERIES: Record<
  BtcTimeframe,
  { labels: string[]; anchors: number[]; volScale: number }
> = {
  '15m': {
    labels: [
      '09:00', '09:15', '09:30', '09:45', '10:00', '10:15', '10:30', '10:45',
      '11:00', '11:15', '11:30', '11:45', '12:00', '12:15', '12:30', 'Now',
    ],
    anchors: [
      95180, 95320, 95210, 95490, 95640, 95580, 95820, 95910,
      95740, 95990, 96120, 96040, 96210, 96330, 96290, 96420,
    ],
    volScale: 420,
  },
  '1H': {
    labels: [
      '00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00',
      '16:00', '18:00', '20:00', '21:00', '22:00', '23:00', 'Now',
    ],
    anchors: [
      93240, 93580, 93410, 93950, 94200, 94050, 94680, 94920,
      95150, 95020, 95490, 95820, 96010, 96190, 96420,
    ],
    volScale: 1350,
  },
  '4H': {
    labels: [
      'Mon AM', 'Mon PM', 'Tue AM', 'Tue PM', 'Wed AM', 'Wed PM', 'Thu AM',
      'Thu PM', 'Fri AM', 'Fri PM', 'Sat AM', 'Sat PM', 'Sun AM', 'Now',
    ],
    anchors: [
      89400, 90120, 89850, 91200, 91880, 91450, 92600,
      93410, 93180, 94520, 95110, 95690, 96020, 96420,
    ],
    volScale: 4600,
  },
  '1D': {
    labels: [
      'D-14', 'D-13', 'D-12', 'D-11', 'D-10', 'D-09', 'D-08', 'D-07',
      'D-06', 'D-05', 'D-04', 'D-03', 'D-02', 'D-01', 'Today',
    ],
    anchors: [
      84100, 85300, 84900, 86450, 87920, 87180, 89240, 90650,
      91400, 91050, 92890, 94150, 95080, 95810, 96420,
    ],
    volScale: 24500,
  },
  '1W': {
    labels: [
      'W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10', 'W11', 'W12', 'Now',
    ],
    anchors: [
      68400, 71200, 69950, 74500, 77800, 76300, 80900, 84200, 86900, 89400, 92100, 94850, 96420,
    ],
    volScale: 118000,
  },
  '1Y': {
    labels: [
      'Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov',
    ],
    anchors: [
      43200, 46800, 58400, 69100, 64300, 67800, 62900, 65400, 61800, 66900, 81500, 96420,
    ],
    volScale: 520000,
  },
  ALL: {
    labels: ['2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
    anchors: [7200, 28900, 47600, 16600, 42250, 73800, 89400, 96420],
    volScale: 2800000,
  },
};

const DEPTH_WIDTH_CLASSES = [
  'w-[22%]',
  'w-[34%]',
  'w-[48%]',
  'w-[62%]',
  'w-[78%]',
  'w-[92%]',
];

const ChartTooltipContent: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: BtcChartPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  const changePct = pt.open > 0 ? ((pt.close - pt.open) / pt.open) * 100 : 0;

  return (
    <div className="p-3 rounded-xl bg-[#08142b]/95 border border-blue-800/70 shadow-2xl text-xs font-mono tabular-nums space-y-1.5 min-w-[195px]">
      <div className="flex items-center justify-between gap-3 border-b border-blue-900/60 pb-1">
        <span className="text-slate-100 font-bold">{pt.time}</span>
        <span className={pt.isUp ? 'text-[#0ecb81] font-bold' : 'text-[#f6465d] font-bold'}>
          {changePct >= 0 ? '+' : ''}
          {changePct.toFixed(2)}%
        </span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px]">
        <span className="text-slate-400">Open:</span>
        <span className="text-right text-slate-200">${formatUsd(pt.open)}</span>
        <span className="text-slate-400">High:</span>
        <span className="text-right text-[#0ecb81]">${formatUsd(pt.high)}</span>
        <span className="text-slate-400">Low:</span>
        <span className="text-right text-[#f6465d]">${formatUsd(pt.low)}</span>
        <span className="text-slate-400">Close:</span>
        <span className="text-right text-blue-300 font-bold">${formatUsd(pt.close)}</span>
        <span className="text-slate-400">MA(7):</span>
        <span className="text-right text-amber-300">${formatUsd(pt.ma7)}</span>
        <span className="text-slate-400">MA(25):</span>
        <span className="text-right text-sky-300">${formatUsd(pt.ma25)}</span>
        <span className="text-slate-400">Vol:</span>
        <span className="text-right text-slate-300">{pt.volumeBtc.toLocaleString()} BTC</span>
      </div>
    </div>
  );
};

export const BitcoinInvestmentSection: React.FC<BitcoinInvestmentSectionProps> = ({
  currentBtcPrice,
  onAdjustBtcPrice,
  isBtcSimRunning,
  onToggleBtcSim,
  investments,
  onCreateInvestment,
  priceAlerts,
  onCreatePriceAlert,
  onDeletePriceAlert,
  adminPaymentAccounts,
  currentUser,
  memberWalletBalance,
  defaultReferralCode,
  commissionPercent,
  onOpenAuthModal,
  onOpenInbox,
  onOpenShares,
}) => {
  const [timeframe, setTimeframe] = useState<BtcTimeframe>('1D');
  const [chartMode, setChartMode] = useState<ChartViewMode>('area');
  const [planType, setPlanType] = useState<PlanType>('spot');
  const [showYieldStudio, setShowYieldStudio] = useState<boolean>(false);
  const [orderMode, setOrderMode] = useState<OrderMode>('market');
  const [limitPriceInput, setLimitPriceInput] = useState<string>(currentBtcPrice.toFixed(2));
  const [usdAmountInput, setUsdAmountInput] = useState<string>('1000');
  const [dcaFrequency, setDcaFrequency] = useState<'weekly' | 'biweekly' | 'monthly'>('monthly');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('btc_wallet');
  const [transactionId, setTransactionId] = useState<string>('');
  const [investorName, setInvestorName] = useState<string>(currentUser?.displayName || '');
  const [investorEmail, setInvestorEmail] = useState<string>(currentUser?.email || '');
  const [confirmKeyword, setConfirmKeyword] = useState<string>('');

  useEffect(() => {
    if (currentUser?.displayName && !investorName) {
      setInvestorName(currentUser.displayName);
    }
    if (currentUser?.email && !investorEmail) {
      setInvestorEmail(currentUser.email);
    }
  }, [currentUser, investorName, investorEmail]);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedSuccess, setSubmittedSuccess] = useState<BitcoinInvestmentRecord | null>(null);
  const [copiedBtcAddress, setCopiedBtcAddress] = useState<boolean>(false);
  const [qrScanWallet, setQrScanWallet] = useState<CompanyWalletRecord | null>(null);

  // Price Alert Quick State
  const [alertPriceInput, setAlertPriceInput] = useState<string>(
    Math.round(currentBtcPrice * 1.03).toString()
  );
  const [alertDirection, setAlertDirection] = useState<'above' | 'below'>('above');
  const [alertNote, setAlertNote] = useState<string>('');
  const [alertSavedBanner, setAlertSavedBanner] = useState<string | null>(null);

  // Ledger Filter
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>(
    'all'
  );

  // Resolve Official BTC Wallet
  const officialBtcWallet = useMemo<CompanyWalletRecord>(() => {
    const merged = mergeCompanyWallets(adminPaymentAccounts.companyWallets);
    return (
      merged.find((w) => w.symbol === 'BTC') ||
      OFFICIAL_COMPANY_WALLETS.find((w) => w.symbol === 'BTC')!
    );
  }, [adminPaymentAccounts.companyWallets]);

  // Synchronized BTC Execution Price
  const effectiveExecutionPrice = useMemo(() => {
    if (orderMode === 'limit') {
      const parsedLimit = safeFiniteNumber(limitPriceInput, 0);
      return parsedLimit > 0 ? roundUsd(parsedLimit) : currentBtcPrice;
    }
    return currentBtcPrice;
  }, [orderMode, limitPriceInput, currentBtcPrice]);

  const parsedUsdAmount = useMemo(() => {
    const raw = safeFiniteNumber(usdAmountInput, 0);
    return raw > 0 ? roundUsd(raw) : 0;
  }, [usdAmountInput]);

  const computedBtcQty = useMemo(() => {
    if (parsedUsdAmount <= 0 || effectiveExecutionPrice <= 0) return 0;
    return roundBtc(parsedUsdAmount / effectiveExecutionPrice);
  }, [parsedUsdAmount, effectiveExecutionPrice]);

  // Dynamic Chart Series Anchored Smoothly to currentBtcPrice
  const chartData = useMemo<BtcChartPoint[]>(() => {
    const base = BASE_SERIES[timeframe];
    const lastAnchor = base.anchors[base.anchors.length - 1] || 96420;
    const scaleFactor = currentBtcPrice / lastAnchor;
    const points: BtcChartPoint[] = [];

    for (let i = 0; i < base.labels.length; i++) {
      const isLast = i === base.labels.length - 1;
      const close = isLast
        ? currentBtcPrice
        : roundUsd(base.anchors[i] * (0.4 + 0.6 * scaleFactor));
      const prevClose = i === 0 ? roundUsd(close * 0.992) : points[i - 1].close;
      const open = prevClose;
      const high = roundUsd(Math.max(open, close) * (1 + ((i % 3) + 1) * 0.0045));
      const low = roundUsd(Math.min(open, close) * (1 - ((i % 2) + 1) * 0.0042));

      const slice7 = points.slice(Math.max(0, i - 6)).map((p) => p.close);
      slice7.push(close);
      const ma7 = roundUsd(slice7.reduce((s, v) => s + v, 0) / slice7.length);

      const ma25 = roundUsd(
        close * 0.978 + (slice7.reduce((s, v) => s + v, 0) / slice7.length) * 0.022
      );

      const volumeBtc = Math.round(base.volScale * (0.65 + ((i * 7) % 10) * 0.065));

      points.push({
        time: base.labels[i],
        open,
        high,
        low,
        close,
        ma7,
        ma25,
        volumeBtc,
        isUp: close >= open,
      });
    }

    return points;
  }, [timeframe, currentBtcPrice]);

  const tickerStats = useMemo(() => {
    const ref24hStart = 93235.8;
    const changeUsd = roundUsd(currentBtcPrice - ref24hStart);
    const changePct = ref24hStart > 0 ? (changeUsd / ref24hStart) * 100 : 0;
    const high24 = roundUsd(Math.max(currentBtcPrice * 1.018, 97680));
    const low24 = roundUsd(Math.min(currentBtcPrice * 0.968, 92840));
    return {
      changeUsd,
      changePct,
      high24,
      low24,
      volBtc: '38,412.64 BTC',
      volUsdt: '$3.71B USDT',
    };
  }, [currentBtcPrice]);

  // Simulated Order Book Around Current BTC Spot Price
  const orderBook = useMemo(() => {
    const askMultipliers = [1.0036, 1.0028, 1.0021, 1.0014, 1.0008, 1.0003];
    const askSizes = [0.8421, 1.324, 0.519, 2.1045, 0.964, 1.482];
    const bidMultipliers = [0.9997, 0.9991, 0.9985, 0.9978, 0.997, 0.9962];
    const bidSizes = [1.621, 0.785, 2.418, 1.192, 0.934, 3.012];

    const asks = askMultipliers.map((mult, idx) => {
      const price = roundUsd(currentBtcPrice * mult);
      const amount = askSizes[idx];
      return {
        price,
        amount,
        totalUsdt: roundUsd(price * amount),
        widthClass: DEPTH_WIDTH_CLASSES[5 - idx],
      };
    });

    const bids = bidMultipliers.map((mult, idx) => {
      const price = roundUsd(currentBtcPrice * mult);
      const amount = bidSizes[idx];
      return {
        price,
        amount,
        totalUsdt: roundUsd(price * amount),
        widthClass: DEPTH_WIDTH_CLASSES[idx],
      };
    });

    return { asks, bids };
  }, [currentBtcPrice]);

  // Portfolio Summary & Live P&L across BTC + all Elon Ecosystem coins
  const portfolioStats = useMemo(() => {
    const activeBtc = investments.filter(
      (i) => i.status !== 'rejected' && (i.coinSymbol || 'BTC') === 'BTC'
    );
    const confirmedBtcList = investments.filter(
      (i) => i.status === 'approved' && (i.coinSymbol || 'BTC') === 'BTC'
    );
    const pendingAll = investments.filter((i) => i.status === 'pending_admin_approval');

    const totalCostUsd = roundUsd(
      activeBtc.reduce((s, r) => s + safeFiniteNumber(r.amountUsd, 0), 0)
    );
    const totalBtc = roundBtc(
      activeBtc.reduce((s, r) => s + safeFiniteNumber(r.btcQuantity, 0), 0)
    );
    const confirmedBtc = roundBtc(
      confirmedBtcList.reduce((s, r) => s + safeFiniteNumber(r.btcQuantity, 0), 0)
    );
    const currentValueUsd = roundUsd(totalBtc * currentBtcPrice);
    const pnlUsd = roundUsd(currentValueUsd - totalCostUsd);
    const pnlPct = totalCostUsd > 0 ? (pnlUsd / totalCostUsd) * 100 : 0;
    const avgEntryPrice = totalBtc > 0 ? roundUsd(totalCostUsd / totalBtc) : currentBtcPrice;

    const allActive = investments.filter((i) => i.status !== 'rejected');
    const btcBetaRatio = currentBtcPrice / 96420;
    const coinMap = new Map<string, { symbol: string; valueUsd: number; costUsd: number }>();

    let allCoinsCostUsd = 0;
    let allCoinsMarketValueUsd = 0;

    allActive.forEach((inv) => {
      const sym = (inv.coinSymbol || 'BTC').toUpperCase();
      const matchedCoin = ELON_ECOSYSTEM_COINS.find((c) => c.symbol === sym);
      const liveUnitPrice =
        sym === 'BTC'
          ? currentBtcPrice
          : matchedCoin
          ? matchedCoin.basePriceUsd * (0.65 + 0.35 * btcBetaRatio)
          : safeFiniteNumber(inv.btcPriceAtOrder, 0);
      const cost = safeFiniteNumber(inv.amountUsd, 0);
      const liveVal = safeFiniteNumber(inv.btcQuantity, 0) * liveUnitPrice;
      allCoinsCostUsd += cost;
      allCoinsMarketValueUsd += liveVal;

      const prevEntry = coinMap.get(sym) || { symbol: sym, valueUsd: 0, costUsd: 0 };
      coinMap.set(sym, {
        symbol: sym,
        valueUsd: roundUsd(prevEntry.valueUsd + liveVal),
        costUsd: roundUsd(prevEntry.costUsd + cost),
      });
    });

    allCoinsCostUsd = roundUsd(allCoinsCostUsd);
    allCoinsMarketValueUsd = roundUsd(allCoinsMarketValueUsd);
    const allCoinsPnlUsd = roundUsd(allCoinsMarketValueUsd - allCoinsCostUsd);
    const allCoinsPnlPct =
      allCoinsCostUsd > 0 ? (allCoinsPnlUsd / allCoinsCostUsd) * 100 : 0;

    const coinBreakdown = Array.from(coinMap.values())
      .map((item) => ({
        ...item,
        pnlPct:
          item.costUsd > 0
            ? ((item.valueUsd - item.costUsd) / item.costUsd) * 100
            : 0,
      }))
      .sort((a, b) => b.valueUsd - a.valueUsd);

    const totalCoinInterestUsd = roundUsd(
      allActive.reduce(
        (s, r) => s + (r.coinInterestReturnUsd ?? roundUsd(safeFiniteNumber(r.amountUsd, 0) * 0.25)),
        0
      )
    );
    const totalMonthlyInterestUsd = roundUsd(
      allActive.reduce(
        (s, r) =>
          s +
          (r.monthlyInterestReturnUsd ??
            (r.planType === 'dca' && r.dcaFrequency === 'monthly' ? 50 : 0)),
        0
      )
    );

    return {
      totalCostUsd,
      totalBtc,
      confirmedBtc,
      pendingCount: pendingAll.length,
      currentValueUsd,
      pnlUsd,
      pnlPct,
      avgEntryPrice,
      allCoinsCostUsd,
      allCoinsMarketValueUsd,
      allCoinsPnlUsd,
      allCoinsPnlPct,
      allActiveCount: allActive.length,
      allConfirmedCount: allActive.filter((i) => i.status === 'approved').length,
      coinBreakdown,
      totalCoinInterestUsd,
      totalMonthlyInterestUsd,
    };
  }, [investments, currentBtcPrice]);

  const btcCoinInterestUsd = roundUsd(parsedUsdAmount * 0.25);
  const btcMonthlyInterestUsd = planType === 'dca' && dcaFrequency === 'monthly' ? 50 : 0;
  const btcProjectedReturnUsd = roundUsd(parsedUsdAmount + btcCoinInterestUsd + btcMonthlyInterestUsd);

  const filteredInvestments = useMemo(() => {
    return investments.filter((inv) => {
      if (ledgerFilter === 'approved') return inv.status === 'approved';
      if (ledgerFilter === 'pending') return inv.status === 'pending_admin_approval';
      if (ledgerFilter === 'rejected') return inv.status === 'rejected';
      return true;
    });
  }, [investments, ledgerFilter]);

  const handleUsdInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 2) return;
    setUsdAmountInput(cleaned);
    setFormError(null);
  };

  const handleBtcInputChange = (raw: string) => {
    const cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) return;
    if (parts[1] && parts[1].length > 8) return;
    const btcVal = safeFiniteNumber(cleaned, 0);
    if (!cleaned) {
      setUsdAmountInput('');
      return;
    }
    if (effectiveExecutionPrice > 0) {
      const nextUsd = roundUsd(btcVal * effectiveExecutionPrice);
      setUsdAmountInput(nextUsd > 0 ? String(nextUsd) : '');
    }
    setFormError(null);
  };

  const handlePickOrderBookPrice = (price: number) => {
    setOrderMode('limit');
    setLimitPriceInput(price.toFixed(2));
    setFormError(null);
  };

  const handleCopyBtcAddress = () => {
    if (!officialBtcWallet.address) return;
    navigator.clipboard.writeText(officialBtcWallet.address);
    setCopiedBtcAddress(true);
    window.setTimeout(() => setCopiedBtcAddress(false), 2000);
  };

  const handleSubmitInvestment = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setFormError(null);
    setSubmittedSuccess(null);

    if (!Number.isFinite(parsedUsdAmount) || parsedUsdAmount < 50) {
      setFormError('Minimum Elon Musk Cryptocurrency allocation is $50.00 USD so network settlement never fails.');
      return;
    }

    if (parsedUsdAmount > 10_000_000) {
      setFormError('Maximum single automated ticket is $10,000,000 USD. Contact Desk for OTC blocks.');
      return;
    }

    if (orderMode === 'limit') {
      const lim = safeFiniteNumber(limitPriceInput, 0);
      if (lim < 1000 || lim > 5_000_000) {
        setFormError('Please enter a valid Limit BTC price between $1,000 and $5,000,000.');
        return;
      }
    }

    const effectiveName = (investorName || currentUser?.displayName || '').trim();
    const effectiveEmail = (investorEmail || currentUser?.email || '').trim();

    if (effectiveName.length < 2) {
      setFormError('Please enter your full legal investor name (at least 2 characters).');
      return;
    }

    if (!isValidEmailAddress(effectiveEmail)) {
      setFormError('Please enter a valid email address for ledger & certificate receipts.');
      return;
    }

    if (paymentMethod === 'member_wallet') {
      if (!currentUser) {
        setFormError('Sign in to your Member Account to settle directly from Member Wallet Balance.');
        return;
      }
      if (memberWalletBalance < parsedUsdAmount) {
        setFormError(
          `Insufficient approved wallet balance ($${formatUsd(
            memberWalletBalance
          )} available vs $${formatUsd(parsedUsdAmount)} needed). Load funds or pay via BTC Wallet.`
        );
        return;
      }
    }

    const trimmedTransactionId = transactionId.trim();

    if (paymentMethod === 'btc_wallet' && trimmedTransactionId.length < 6) {
      setFormError(
        'Enter your Elon Musk Cryptocurrency Transaction ID (TXID, minimum 6 characters) before confirming.'
      );
      return;
    }

    if (paymentMethod === 'wire' && trimmedTransactionId.length < 4) {
      setFormError(
        'Enter your Wire / ACH Transaction ID (minimum 4 characters) so Treasury can match your deposit accurately.'
      );
      return;
    }

    if (paymentMethod === 'member_wallet' && trimmedTransactionId.length < 4) {
      setFormError(
        'Enter a Transaction ID (minimum 4 characters) or tap Auto-ID for this wallet allocation.'
      );
      return;
    }

    if (confirmKeyword.trim() !== 'CONFIRM') {
      setFormError('Type CONFIRM in uppercase inside the safety box to verify your Elon Musk Cryptocurrency order.');
      return;
    }

    setIsSubmitting(true);

    const now = new Date();
    const record: BitcoinInvestmentRecord = {
      investmentId: `BTC-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      coinSymbol: 'BTC',
      coinName: 'Elon Musk Cryptocurrency',
      planType,
      orderMode,
      amountUsd: parsedUsdAmount,
      btcPriceAtOrder: effectiveExecutionPrice,
      btcQuantity: roundBtc(parsedUsdAmount / effectiveExecutionPrice),
      paymentMethod,
      transactionId: trimmedTransactionId,
      paymentReference: trimmedTransactionId,
      btcDestinationAddress: officialBtcWallet.address,
      investorName: effectiveName,
      investorEmail: effectiveEmail,
      coinInterestRatePercent: 25,
      coinInterestReturnUsd: btcCoinInterestUsd,
      monthlyInterestReturnUsd: btcMonthlyInterestUsd,
      projectedTotalReturnUsd: btcProjectedReturnUsd,
      ...(planType === 'dca' ? { dcaFrequency } : {}),
      ...(defaultReferralCode
        ? {
            referralCodeUsed: defaultReferralCode,
            referralCommissionPercent: commissionPercent,
            referralCommissionAmount: roundUsd(parsedUsdAmount * (commissionPercent / 100)),
          }
        : {}),
      status: 'pending_admin_approval',
      submittedAt: now.toISOString(),
      dateStr: now.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    const accepted = onCreateInvestment(record);
    setIsSubmitting(false);

    if (!accepted) {
      setFormError('Order validation failed. Please review your balance and inputs.');
      return;
    }

    setSubmittedSuccess(record);
    setTransactionId('');
    setConfirmKeyword('');
  };

  const handleSaveAlert = (e: React.FormEvent) => {
    e.preventDefault();
    const target = roundUsd(safeFiniteNumber(alertPriceInput, 0));
    if (target < 1000) return;
    onCreatePriceAlert(target, alertDirection, alertNote);
    setAlertNote('');
    setAlertSavedBanner(
      `Alert armed: notify in Inbox when BTC moves ${alertDirection} $${formatUsd(target)}`
    );
    window.setTimeout(() => setAlertSavedBanner(null), 4000);
  };

  const yDomain = useMemo<[number, number]>(() => {
    const prices = chartData.flatMap((d) => [d.low, d.high]);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const pad = Math.max(250, (max - min) * 0.14);
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [chartData]);

  return (
    <section
      id="bitcoin-investment"
      className="bg-[#040a18] text-slate-100 py-6 sm:py-8 border-b border-blue-900/50"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 space-y-5">
        {/* MY PORTFOLIO SUMMARY PANEL (ALL COINS AGGREGATE VALUE & TOTAL P&L %) */}
        <div
          id="my-portfolio-summary"
          className="rounded-2xl bg-gradient-to-br from-[#0a1936] via-[#08142b] to-[#170f29] border border-blue-700/60 p-4 sm:p-5 shadow-xl shadow-blue-950/40 space-y-4"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 text-white flex items-center justify-center shadow-lg shrink-0">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    My Portfolio
                  </h2>
                  <span className="px-2 py-0.5 rounded bg-blue-950/90 border border-blue-500/40 text-blue-300 text-[10px] font-mono font-bold">
                    ALL ACTIVE COINS ({portfolioStats.allActiveCount})
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Live aggregate value across Elon Musk Cryptocurrency (BTC) &amp; all Elon Ecosystem coin investments.
                </p>
              </div>
            </div>

            {/* Total Profit/Loss Percentage Indicator */}
            <div className="flex flex-wrap items-center gap-3 self-start md:self-center">
              <div
                className={`px-3.5 py-2 rounded-xl border flex items-center gap-2.5 font-mono tabular-nums ${
                  portfolioStats.allCoinsPnlPct >= 0
                    ? 'bg-[#0ecb81]/12 border-[#0ecb81]/45 text-[#0ecb81]'
                    : 'bg-[#f6465d]/12 border-[#f6465d]/45 text-[#f6465d]'
                }`}
              >
                {portfolioStats.allCoinsPnlPct >= 0 ? (
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                ) : (
                  <ArrowDownRight className="w-4 h-4 shrink-0" />
                )}
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-300 font-sans font-semibold">
                    Total Profit/Loss
                  </div>
                  <div className="text-sm sm:text-base font-bold leading-tight">
                    {portfolioStats.allCoinsPnlPct >= 0 ? '+' : ''}
                    {portfolioStats.allCoinsPnlPct.toFixed(2)}%
                    <span className="ml-1.5 text-xs opacity-90">
                      ({portfolioStats.allCoinsPnlUsd >= 0 ? '+' : ''}$
                      {formatUsd(portfolioStats.allCoinsPnlUsd)})
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono tabular-nums">
            <div className="p-3 rounded-xl bg-[#040a18]/90 border border-blue-900/60">
              <div className="text-[11px] font-sans text-slate-400">Total Active Investment Value</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                ${formatUsd(portfolioStats.allCoinsMarketValueUsd)}
              </div>
              <div className="text-[10px] text-blue-300">
                {portfolioStats.allConfirmedCount} Confirmed · {portfolioStats.pendingCount} Pending
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#040a18]/90 border border-blue-900/60">
              <div className="text-[11px] font-sans text-slate-400">Total Principal Invested</div>
              <div className="text-lg sm:text-xl font-bold text-blue-300 mt-0.5">
                ${formatUsd(portfolioStats.allCoinsCostUsd)}
              </div>
              <div className="text-[10px] text-slate-400">
                Across {portfolioStats.coinBreakdown.length || 0} Coin
                {portfolioStats.coinBreakdown.length === 1 ? '' : 's'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#040a18]/90 border border-blue-900/60">
              <div className="text-[11px] font-sans text-slate-400">25% + Monthly Return Bonus</div>
              <div className="text-lg sm:text-xl font-bold text-[#0ecb81] mt-0.5">
                +${formatUsd(portfolioStats.totalCoinInterestUsd + portfolioStats.totalMonthlyInterestUsd)}
              </div>
              <div className="text-[10px] text-slate-400">
                {portfolioStats.totalMonthlyInterestUsd > 0
                  ? `Includes +$${formatUsd(portfolioStats.totalMonthlyInterestUsd)}/mo`
                  : '25% All-Coin Bonus'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#040a18]/90 border border-blue-900/60">
              <div className="text-[11px] font-sans text-slate-400">Total Value + Interest</div>
              <div className="text-lg sm:text-xl font-bold text-white mt-0.5">
                $
                {formatUsd(
                  roundUsd(
                    portfolioStats.allCoinsMarketValueUsd +
                      portfolioStats.totalCoinInterestUsd +
                      portfolioStats.totalMonthlyInterestUsd
                  )
                )}
              </div>
              <div
                className={`text-[10px] font-bold ${
                  portfolioStats.allCoinsPnlPct >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                }`}
              >
                Market P&amp;L: {portfolioStats.allCoinsPnlPct >= 0 ? '+' : ''}
                {portfolioStats.allCoinsPnlPct.toFixed(2)}%
              </div>
            </div>
          </div>

          {portfolioStats.coinBreakdown.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-blue-900/50">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Active Coins:
              </span>
              {portfolioStats.coinBreakdown.map((coin) => (
                <span
                  key={coin.symbol}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#040a18] border border-blue-800/70 text-[11px] font-mono tabular-nums"
                >
                  <span className="font-bold text-white">{coin.symbol}</span>
                  <span className="text-blue-300">${formatUsd(coin.valueUsd)}</span>
                  <span
                    className={
                      coin.pnlPct >= 0 ? 'text-[#0ecb81] font-bold' : 'text-[#f6465d] font-bold'
                    }
                  >
                    {coin.pnlPct >= 0 ? '+' : ''}
                    {coin.pnlPct.toFixed(2)}%
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* MARKET TICKER HEADER BAR */}
        <div className="rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 shadow-xl shadow-blue-950/30">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Pair Identity + Live Price */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 text-white flex items-center justify-center shadow-lg shadow-blue-900/40 shrink-0">
                  <Bitcoin className="w-6 h-6 stroke-[2.4]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                      BTC / USDT
                    </h1>
                    <span className="px-2 py-0.5 rounded bg-blue-950/80 border border-blue-500/40 text-blue-300 text-[10px] font-mono font-bold">
                      Elon Musk Cryptocurrency
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Direct Treasury BTC Desk · Zero Platform Fee
                  </p>
                </div>
              </div>

              <div className="flex items-baseline gap-3">
                <span
                  className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                    tickerStats.changeUsd >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                  }`}
                >
                  ${formatUsd(currentBtcPrice)}
                </span>
                <span
                  className={`inline-flex items-center gap-0.5 text-xs font-mono font-semibold tabular-nums ${
                    tickerStats.changeUsd >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                  }`}
                >
                  {tickerStats.changeUsd >= 0 ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  {tickerStats.changePct >= 0 ? '+' : ''}
                  {tickerStats.changePct.toFixed(2)}%
                </span>
              </div>
            </div>

            {/* 24h Market Stats + Sim Controls */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-slate-400">24h High</div>
                <div className="text-white font-semibold">${formatUsd(tickerStats.high24)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">24h Low</div>
                <div className="text-white font-semibold">${formatUsd(tickerStats.low24)}</div>
              </div>
              <div>
                <div className="text-[10px] text-slate-400">24h Volume</div>
                <div className="text-white font-semibold">{tickerStats.volUsdt}</div>
              </div>

              <div className="flex items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  onClick={() => onAdjustBtcPrice(roundUsd(currentBtcPrice * 0.985))}
                  className="px-2 py-1.5 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/70 text-[#f6465d] text-[11px] font-bold cursor-pointer"
                  title="Simulate -1.5% dip"
                >
                  -1.5%
                </button>
                <button
                  type="button"
                  onClick={() => onAdjustBtcPrice(roundUsd(currentBtcPrice * 1.015))}
                  className="px-2 py-1.5 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/70 text-[#0ecb81] text-[11px] font-bold cursor-pointer"
                  title="Simulate +1.5% rally"
                >
                  +1.5%
                </button>
                <button
                  type="button"
                  onClick={onToggleBtcSim}
                  className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                    isBtcSimRunning
                      ? 'bg-[#0ecb81]/15 border-[#0ecb81]/50 text-[#0ecb81]'
                      : 'bg-[#0b1b3a] border-blue-800/70 text-slate-100 hover:border-blue-500/70'
                  }`}
                >
                  {isBtcSimRunning ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Live Tick</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Paused</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* SECTION QUICK-JUMP NAVIGATION PILLS */}
        <div className="flex flex-wrap items-center gap-2">
          <a
            href="#btc-terminal-grid"
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 text-white text-xs font-bold shadow cursor-pointer"
          >
            BTC Spot Terminal &amp; Chart
          </a>
          <a
            href="#elon-crypto-coins"
            className="px-3 py-1.5 rounded-xl bg-[#08142b] hover:bg-blue-900/50 border border-blue-800/70 text-blue-200 hover:text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Elon Ecosystem Coins (DOGE · GROK-AI · MARS-X)
          </a>
          <button
            type="button"
            onClick={() => setShowYieldStudio((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
              showYieldStudio
                ? 'bg-[#0ecb81]/20 border-[#0ecb81]/60 text-[#0ecb81] shadow'
                : 'bg-[#08142b] hover:bg-blue-900/50 border-blue-800/70 text-[#0ecb81] hover:text-white'
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>
              {showYieldStudio
                ? 'Close 25% + $50/mo Yield Studio'
                : '25% + $50/mo Yield Calculator & Coin Compare'}
            </span>
          </button>
        </div>

        {showYieldStudio && (
          <YieldProjectionStudio
            currentBtcPrice={currentBtcPrice}
            onApplyToBtcTicket={(amountUsd, includeMonthly) => {
              setUsdAmountInput(String(amountUsd));
              setPlanType(includeMonthly ? 'dca' : 'spot');
              if (includeMonthly) {
                setDcaFrequency('monthly');
              }
              setFormError(null);
              document
                .getElementById('btc-terminal-grid')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onJumpToElonCoins={() => {
              document
                .getElementById('elon-crypto-coins')
                ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            onClose={() => setShowYieldStudio(false)}
          />
        )}

        {/* PORTFOLIO SNAPSHOT STRIP */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#08142b] border border-blue-900/60">
            <div className="text-[11px] text-slate-400">My BTC Holdings</div>
            <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-white mt-0.5">
              {formatBtc(portfolioStats.totalBtc)} BTC
            </div>
            <div className="text-[11px] font-mono text-slate-400 tabular-nums">
              {formatBtc(portfolioStats.confirmedBtc)} BTC Confirmed · {portfolioStats.pendingCount}{' '}
              Pending
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#08142b] border border-blue-900/60">
            <div className="text-[11px] text-slate-400">Current Market Value</div>
            <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-blue-300 mt-0.5">
              ${formatUsd(portfolioStats.currentValueUsd)}
            </div>
            <div className="text-[11px] font-mono text-slate-400 tabular-nums">
              Avg Entry: ${formatUsd(portfolioStats.avgEntryPrice)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#08142b] border border-blue-900/60">
            <div className="text-[11px] text-slate-400">25% Coin + Monthly Return</div>
            <div
              className="text-base sm:text-lg font-bold font-mono tabular-nums mt-0.5 text-[#0ecb81]"
            >
              +${formatUsd(portfolioStats.totalCoinInterestUsd)}
            </div>
            <div className="text-[11px] font-mono text-slate-400 tabular-nums">
              {portfolioStats.totalMonthlyInterestUsd > 0
                ? `+$${formatUsd(portfolioStats.totalMonthlyInterestUsd)}/mo Monthly Bonus`
                : `Live P&L: ${portfolioStats.pnlUsd >= 0 ? '+' : ''}$${formatUsd(portfolioStats.pnlUsd)}`}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[#08142b] border border-blue-900/60 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-400">Approved Wallet</span>
              <button
                type="button"
                onClick={onOpenShares}
                className="text-[10px] font-mono text-blue-300 hover:underline cursor-pointer"
              >
                TSLA Desk →
              </button>
            </div>
            <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-white mt-0.5">
              ${formatUsd(memberWalletBalance)}
            </div>
            <button
              type="button"
              onClick={() => onOpenAuthModal(currentUser ? 'signin' : 'register')}
              className="text-left text-[11px] font-mono text-[#0ecb81] hover:underline cursor-pointer"
            >
              {currentUser ? 'Manage Wallet / Load Funds' : 'Sign In to Enable Wallet Pay'}
            </button>
          </div>
        </div>

        {/* MAIN EXCHANGE TERMINAL GRID: CHART + ORDER BOOK (LEFT 8) | TRADE FORM (RIGHT 4) */}
        <div id="btc-terminal-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT COLUMN: INTERACTIVE BITCOIN CHART + ORDER BOOK */}
          <div className="lg:col-span-8 space-y-4">
            {/* INTERACTIVE RECHARTS BTC CHART CARD */}
            <div className="rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 space-y-4">
              {/* Timeframe + Mode Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-900/60 pb-3">
                <div className="flex flex-wrap items-center gap-1">
                  {TIMEFRAMES.map((tf) => {
                    const active = timeframe === tf;
                    return (
                      <button
                        key={tf}
                        type="button"
                        onClick={() => setTimeframe(tf)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold transition-colors cursor-pointer ${
                          active
                            ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow'
                            : 'text-slate-400 hover:text-white hover:bg-[#0b1b3a]'
                        }`}
                      >
                        {tf}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1 bg-[#040a18] p-1 rounded-lg border border-blue-900/60">
                  <button
                    type="button"
                    onClick={() => setChartMode('area')}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                      chartMode === 'area'
                        ? 'bg-blue-900/60 text-blue-200 border border-blue-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Area + Vol
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('ma')}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer ${
                      chartMode === 'ma'
                        ? 'bg-blue-900/60 text-blue-200 border border-blue-500/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Price + MA(7/25)
                  </button>
                </div>
              </div>

              {/* Price & MA Readout */}
              <div className="flex flex-wrap items-center gap-4 text-[11px] font-mono tabular-nums">
                <span className="text-slate-400">
                  Pair: <strong className="text-white">BTC/USDT</strong>
                </span>
                <span className="text-amber-300">
                  MA(7): ${formatUsd(chartData[chartData.length - 1]?.ma7 || currentBtcPrice)}
                </span>
                <span className="text-sky-300">
                  MA(25): ${formatUsd(chartData[chartData.length - 1]?.ma25 || currentBtcPrice)}
                </span>
                <span className="text-slate-400">
                  Timeframe: <strong className="text-blue-300">{timeframe}</strong>
                </span>
              </div>

              {/* Recharts Canvas */}
              <div className="h-[310px] sm:h-[360px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="btcPriceAreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="#1e3a8a" strokeOpacity={0.35} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="time"
                      stroke="#94a3b8"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      axisLine={{ stroke: '#1e3a8a' }}
                      tickLine={false}
                    />
                    <YAxis
                      yAxisId="price"
                      orientation="right"
                      domain={yDomain}
                      stroke="#94a3b8"
                      tick={{ fontSize: 11, fill: '#94a3b8' }}
                      axisLine={false}
                      tickLine={false}
                      width={66}
                      tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                    />
                    <YAxis yAxisId="volume" orientation="left" hide domain={[0, 'dataMax * 4']} />
                    <Tooltip content={<ChartTooltipContent />} />
                    <ReferenceLine
                      yAxisId="price"
                      y={currentBtcPrice}
                      stroke="#60a5fa"
                      strokeDasharray="4 4"
                      strokeWidth={1.2}
                    />

                    {priceAlerts
                      .filter((a) => a.status === 'active')
                      .slice(0, 3)
                      .map((al) => (
                        <ReferenceLine
                          key={al.id}
                          yAxisId="price"
                          y={al.targetPrice}
                          stroke={al.direction === 'above' ? '#0ecb81' : '#f6465d'}
                          strokeDasharray="2 3"
                          strokeWidth={1}
                        />
                      ))}

                    <Bar yAxisId="volume" dataKey="volumeBtc" barSize={14} opacity={0.45}>
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={`vol-${idx}`}
                          fill={entry.isUp ? '#0ecb81' : '#f6465d'}
                        />
                      ))}
                    </Bar>

                    {chartMode === 'area' ? (
                      <Area
                        yAxisId="price"
                        type="monotone"
                        dataKey="close"
                        stroke="#60a5fa"
                        strokeWidth={2.2}
                        fill="url(#btcPriceAreaFill)"
                        activeDot={{ r: 5, fill: '#60a5fa', stroke: '#040a18', strokeWidth: 2 }}
                      />
                    ) : (
                      <Line
                        yAxisId="price"
                        type="monotone"
                        dataKey="close"
                        stroke="#0ecb81"
                        strokeWidth={2.2}
                        dot={false}
                        activeDot={{ r: 5, fill: '#0ecb81', stroke: '#040a18', strokeWidth: 2 }}
                      />
                    )}

                    <Line
                      yAxisId="price"
                      type="monotone"
                      dataKey="ma7"
                      stroke="#f59e0b"
                      strokeWidth={chartMode === 'ma' ? 1.8 : 1.1}
                      strokeOpacity={chartMode === 'ma' ? 0.95 : 0.45}
                      dot={false}
                    />
                    <Line
                      yAxisId="price"
                      type="monotone"
                      dataKey="ma25"
                      stroke="#38bdf8"
                      strokeWidth={chartMode === 'ma' ? 1.8 : 1.1}
                      strokeOpacity={chartMode === 'ma' ? 0.9 : 0.4}
                      dot={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* INTERACTIVE ORDER BOOK + MARKET SENTIMENT METER */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-stretch">
              <div className="xl:col-span-7 rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <Activity className="w-4 h-4 text-blue-400" />
                      <span>BTC / USDT Order Book</span>
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      Tap any Ask or Bid price row to safely populate a Limit order without typing errors.
                    </p>
                  </div>
                  <span className="text-[11px] font-mono text-[#0ecb81] bg-[#0ecb81]/10 border border-[#0ecb81]/30 px-2.5 py-1 rounded-lg">
                    Spread: $18.50 (0.02%)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono tabular-nums">
                  {/* Bids (Green Buy Wall) */}
                  <div className="space-y-1">
                    <div className="grid grid-cols-3 text-[10px] text-slate-400 pb-1 border-b border-blue-900/60">
                      <span>Bid Price (USDT)</span>
                      <span className="text-right">Amount (BTC)</span>
                      <span className="text-right">Total (USDT)</span>
                    </div>
                    {orderBook.bids.map((row, idx) => (
                      <button
                        key={`bid-${idx}`}
                        type="button"
                        onClick={() => handlePickOrderBookPrice(row.price)}
                        className="relative w-full grid grid-cols-3 items-center py-1 px-1.5 rounded hover:bg-[#0b1b3a] text-left cursor-pointer overflow-hidden"
                      >
                        <span
                          className={`absolute inset-y-0 right-0 bg-[#0ecb81]/12 pointer-events-none ${row.widthClass}`}
                        />
                        <span className="relative text-[#0ecb81] font-semibold">
                          ${formatUsd(row.price)}
                        </span>
                        <span className="relative text-right text-slate-100">
                          {row.amount.toFixed(4)}
                        </span>
                        <span className="relative text-right text-slate-400">
                          ${Math.round(row.totalUsdt).toLocaleString()}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Asks (Red Sell Wall) */}
                  <div className="space-y-1">
                    <div className="grid grid-cols-3 text-[10px] text-slate-400 pb-1 border-b border-blue-900/60">
                      <span>Ask Price (USDT)</span>
                      <span className="text-right">Amount (BTC)</span>
                      <span className="text-right">Total (USDT)</span>
                    </div>
                    {orderBook.asks.map((row, idx) => (
                      <button
                        key={`ask-${idx}`}
                        type="button"
                        onClick={() => handlePickOrderBookPrice(row.price)}
                        className="relative w-full grid grid-cols-3 items-center py-1 px-1.5 rounded hover:bg-[#0b1b3a] text-left cursor-pointer overflow-hidden"
                      >
                        <span
                          className={`absolute inset-y-0 right-0 bg-[#f6465d]/12 pointer-events-none ${row.widthClass}`}
                        />
                        <span className="relative text-[#f6465d] font-semibold">
                          ${formatUsd(row.price)}
                        </span>
                        <span className="relative text-right text-slate-100">
                          {row.amount.toFixed(4)}
                        </span>
                        <span className="relative text-right text-slate-400">
                          ${Math.round(row.totalUsdt).toLocaleString()}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="xl:col-span-5 flex flex-col [&>*]:flex-1">
                <MarketSentimentMeter
                  currentPrice={currentBtcPrice}
                  changePct24h={tickerStats.changePct}
                  timeframe={timeframe}
                  trendPoints={chartData}
                />
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: MISTAKE-PROOF BITCOIN INVEST / BUY TICKET */}
          <div className="lg:col-span-4 rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 space-y-4">
            {/* Plan Type Tabs (Spot / Monthly +$50 / Vault +25%) */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#040a18] border border-blue-900/60">
              {[
                { id: 'spot' as const, label: 'Spot +25%', icon: Coins },
                { id: 'dca' as const, label: 'Monthly +$50', icon: CalendarClock },
                { id: 'vault' as const, label: 'Vault +25%', icon: Vault },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = planType === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setPlanType(tab.id);
                      if (tab.id === 'dca') {
                        setDcaFrequency('monthly');
                      }
                    }}
                    className={`py-2 px-1.5 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {planType === 'dca' && (
              <div className="space-y-2">
                <div className="p-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">Schedule:</span>
                  <div className="flex items-center gap-1">
                    {(['monthly', 'weekly', 'biweekly'] as const).map((freq) => (
                      <button
                        key={freq}
                        type="button"
                        onClick={() => setDcaFrequency(freq)}
                        className={`px-2 py-1 rounded text-[11px] font-semibold capitalize cursor-pointer ${
                          dcaFrequency === freq
                            ? 'bg-blue-600/25 text-blue-200 border border-blue-500/50'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {freq}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-[#0ecb81]/10 border border-[#0ecb81]/30 text-[11px] text-[#0ecb81] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {dcaFrequency === 'monthly' ? (
                      <>
                        Monthly Investment Active: Earns <strong>+$50.00/mo</strong> fixed monthly interest + <strong>25% BTC bonus</strong>.
                      </>
                    ) : (
                      <>
                        Select <strong>Monthly</strong> above to unlock the <strong>+$50.00/mo</strong> fixed monthly interest return alongside 25% coin interest.
                      </>
                    )}
                  </span>
                </div>
              </div>
            )}

            {planType === 'vault' && (
              <div className="p-2.5 rounded-xl bg-[#0ecb81]/10 border border-[#0ecb81]/30 text-[11px] text-[#0ecb81] flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  Treasury Cold-Storage Vault earns <strong>25% Coin Interest</strong> (switch to Monthly Plan for an extra <strong>+$50/mo</strong> return).
                </span>
              </div>
            )}

            {/* Market / Limit Mode Switch */}
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setOrderMode('market')}
                  className={`pb-1 font-bold border-b-2 cursor-pointer ${
                    orderMode === 'market'
                      ? 'text-blue-300 border-blue-500'
                      : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  Market Order
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOrderMode('limit');
                    if (!limitPriceInput) setLimitPriceInput(currentBtcPrice.toFixed(2));
                  }}
                  className={`pb-1 font-bold border-b-2 cursor-pointer ${
                    orderMode === 'limit'
                      ? 'text-blue-300 border-blue-500'
                      : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  Limit Order
                </button>
              </div>
              <span className="text-[11px] font-mono text-slate-400">0.00% Fee</span>
            </div>

            <form onSubmit={handleSubmitInvestment} className="space-y-3">
              {/* Execution Price Field */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>{orderMode === 'market' ? 'Spot Market Price' : 'Limit Price (USD)'}</span>
                  {orderMode === 'limit' && (
                    <button
                      type="button"
                      onClick={() => setLimitPriceInput(currentBtcPrice.toFixed(2))}
                      className="text-blue-300 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Use Market</span>
                    </button>
                  )}
                </div>
                {orderMode === 'market' ? (
                  <div className="px-3 py-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 text-sm font-mono tabular-nums text-white flex items-center justify-between">
                    <span>${formatUsd(currentBtcPrice)}</span>
                    <span className="text-[11px] text-[#0ecb81]">Best Market</span>
                  </div>
                ) : (
                  <input
                    type="text"
                    inputMode="decimal"
                    value={limitPriceInput}
                    onChange={(e) => {
                      const val = e.target.value.replace(/[^0-9.]/g, '');
                      setLimitPriceInput(val);
                      setFormError(null);
                    }}
                    placeholder="96420.00"
                    className="w-full px-3 py-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-sm font-mono tabular-nums text-white focus:outline-none"
                  />
                )}
              </div>

              {/* USD Total Input */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Investment Total (USD)</span>
                  <span className="font-mono">Min $50.00</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={usdAmountInput}
                    onChange={(e) => handleUsdInputChange(e.target.value)}
                    placeholder="1000.00"
                    className="w-full pl-3 pr-14 py-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-sm font-mono tabular-nums text-white focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">
                    USD
                  </span>
                </div>
              </div>

              {/* Quick USD Presets + Balance % Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[500, 1000, 5000, 25000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setUsdAmountInput(String(preset));
                      setFormError(null);
                    }}
                    className="flex-1 min-w-[60px] py-1 px-2 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/70 text-[11px] font-mono tabular-nums text-slate-100 cursor-pointer"
                  >
                    ${preset.toLocaleString()}
                  </button>
                ))}
                {paymentMethod === 'member_wallet' && memberWalletBalance >= 50 && (
                  <>
                    {[0.25, 0.5, 1].map((pct) => {
                      const val = roundUsd(memberWalletBalance * pct);
                      return (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => {
                            setUsdAmountInput(String(val));
                            setFormError(null);
                          }}
                          className="py-1 px-2 rounded-lg bg-[#0ecb81]/15 hover:bg-[#0ecb81]/25 border border-[#0ecb81]/40 text-[11px] font-mono text-[#0ecb81] cursor-pointer"
                        >
                          {Math.round(pct * 100)}%
                        </button>
                      );
                    })}
                  </>
                )}
              </div>

              {/* Receive BTC Input (Bidirectional Sync) */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span>Estimated BTC Receive</span>
                  <span className="font-mono text-blue-300">8-decimal sats</span>
                </div>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="decimal"
                    value={computedBtcQty > 0 ? computedBtcQty.toFixed(6) : ''}
                    onChange={(e) => handleBtcInputChange(e.target.value)}
                    placeholder="0.010371"
                    className="w-full pl-3 pr-14 py-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-sm font-mono tabular-nums text-blue-300 font-bold focus:outline-none"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-blue-300">
                    BTC
                  </span>
                </div>
              </div>

              {/* Settlement Method Selector */}
              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-400 block">Payment Settlement Method</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'btc_wallet' as const, label: 'BTC Wallet' },
                    { id: 'member_wallet' as const, label: 'Member Bal' },
                    { id: 'wire' as const, label: 'Wire / ACH' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(m.id);
                        setFormError(null);
                      }}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                        paymentMethod === m.id
                          ? 'bg-blue-900/50 border-blue-500 text-white'
                          : 'bg-[#040a18] border-blue-900/60 text-slate-400 hover:text-white'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Official BTC Deposit Wallet + QR Panel */}
              {paymentMethod === 'btc_wallet' && (
                <div className="p-3 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-2">
                  <div className="flex items-start gap-3">
                    <WalletQRCode
                      address={officialBtcWallet.address}
                      label="Official BTC Treasury Wallet"
                      size={68}
                      onExpand={() => setQrScanWallet(officialBtcWallet)}
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="text-[11px] font-bold text-blue-300">
                        {officialBtcWallet.name}
                      </div>
                      <div className="text-[10px] font-mono text-slate-400">
                        Network: {officialBtcWallet.network}
                      </div>
                      <div className="text-[10px] font-mono text-white break-all select-all">
                        {officialBtcWallet.address}
                      </div>
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleCopyBtcAddress}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0b1b3a] hover:bg-blue-900/50 text-[10px] font-mono text-slate-100 cursor-pointer"
                        >
                          {copiedBtcAddress ? (
                            <Check className="w-3 h-3 text-[#0ecb81]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          <span>{copiedBtcAddress ? 'Copied' : 'Copy'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setQrScanWallet(officialBtcWallet)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#0b1b3a] hover:bg-blue-900/50 text-[10px] font-mono text-blue-300 cursor-pointer"
                        >
                          <QrCode className="w-3 h-3" />
                          <span>Enlarge QR</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'member_wallet' && (
                <div className="p-3 rounded-xl bg-[#040a18] border border-blue-900/60 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <Wallet className="w-4 h-4 text-[#0ecb81]" />
                    <span className="text-slate-400">Approved Balance:</span>
                  </div>
                  <span className="font-mono font-bold text-white tabular-nums">
                    ${formatUsd(memberWalletBalance)}
                  </span>
                </div>
              )}

              {/* Explicit Transaction ID Field (Saved on Record & Sent in Inbox Notification) */}
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <label htmlFor="btc-transaction-id" className="font-semibold text-slate-300">
                    Transaction ID
                  </label>
                  {paymentMethod === 'member_wallet' ? (
                    <button
                      type="button"
                      onClick={() => {
                        const generated = `TXN-WAL-${Date.now().toString().slice(-6)}`;
                        setTransactionId(generated);
                        setFormError(null);
                      }}
                      className="text-blue-300 hover:underline font-mono cursor-pointer"
                    >
                      Generate Auto-ID
                    </button>
                  ) : (
                    <span className="font-mono text-blue-300">
                      {paymentMethod === 'btc_wallet' ? 'Required · BTC TXID' : 'Required · Wire Ref'}
                    </span>
                  )}
                </div>
                <input
                  id="btc-transaction-id"
                  type="text"
                  value={transactionId}
                  onChange={(e) => {
                    setTransactionId(e.target.value);
                    setFormError(null);
                  }}
                  placeholder={
                    paymentMethod === 'btc_wallet'
                      ? 'Enter Elon Musk Cryptocurrency TXID...'
                      : paymentMethod === 'wire'
                      ? 'Enter Wire / ACH Transaction ID...'
                      : 'Enter Transaction ID (or tap Generate Auto-ID)...'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-xs font-mono text-white focus:outline-none"
                />
              </div>

              {/* Investor Identity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={investorName}
                  onChange={(e) => {
                    setInvestorName(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Investor Full Name"
                  className="px-3 py-2 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-xs text-white focus:outline-none"
                />
                <input
                  type="email"
                  value={investorEmail}
                  onChange={(e) => {
                    setInvestorEmail(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Receipt Email Address"
                  className="px-3 py-2 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-xs text-white focus:outline-none"
                />
              </div>

              {/* Live 25% Coin Interest & $50 Monthly Return Calculator */}
              <div className="p-3 rounded-xl bg-[#040a18] border border-[#0ecb81]/40 space-y-1.5 text-[11px] font-mono tabular-nums">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">25% All-Coin Interest:</span>
                  <span className="text-[#0ecb81] font-bold">
                    +${formatUsd(btcCoinInterestUsd)} (+{formatBtc(roundBtc(computedBtcQty * 0.25), 4)} BTC)
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Monthly Investment Return:</span>
                  <span className={btcMonthlyInterestUsd > 0 ? 'text-[#0ecb81] font-bold' : 'text-blue-300'}>
                    {btcMonthlyInterestUsd > 0
                      ? '+$50.00 / mo'
                      : '$0.00 (Choose Monthly +$50)'}
                  </span>
                </div>
                <div className="pt-1 border-t border-blue-900/60 flex items-center justify-between text-xs">
                  <span className="text-slate-200 font-semibold">Projected Return Value:</span>
                  <span className="text-white font-bold">${formatUsd(btcProjectedReturnUsd)}</span>
                </div>
              </div>

              {/* Mandatory Safety CONFIRM Input (Prevents Accidental Orders) */}
              <div className="p-2.5 rounded-xl bg-[#040a18] border border-blue-500/40 space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-blue-300 font-bold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Zero-Mistake Verification</span>
                  </span>
                  <span className="text-slate-400">Type CONFIRM</span>
                </div>
                <input
                  type="text"
                  value={confirmKeyword}
                  onChange={(e) => {
                    setConfirmKeyword(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="Type CONFIRM to verify amount & wallet"
                  className="w-full px-3 py-1.5 rounded-lg bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-xs font-mono tracking-wider text-white focus:outline-none"
                />
              </div>

              {formError && (
                <div className="p-2.5 rounded-xl bg-[#f6465d]/15 border border-[#f6465d]/50 text-xs text-[#f6465d] flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {submittedSuccess && (
                <div className="p-3 rounded-xl bg-[#0ecb81]/15 border border-[#0ecb81]/50 text-xs text-[#0ecb81] space-y-1.5">
                  <div className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>BTC Allocation {submittedSuccess.investmentId} Submitted!</span>
                  </div>
                  <p className="text-slate-100 text-[11px]">
                    {formatBtc(submittedSuccess.btcQuantity)} BTC ($
                    {formatUsd(submittedSuccess.amountUsd)}) · TXID:{' '}
                    <span className="font-mono font-bold text-blue-300">
                      {submittedSuccess.transactionId || submittedSuccess.paymentReference}
                    </span>{' '}
                    routed to Elon Musk Official Management Table with your location attached.
                  </p>
                  <button
                    type="button"
                    onClick={onOpenInbox}
                    className="text-[11px] font-bold underline cursor-pointer"
                  >
                    Open In-App Inbox Receipt →
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 hover:from-blue-500 hover:to-red-500 disabled:opacity-50 text-white font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-blue-950/50"
              >
                <Bitcoin className="w-4 h-4 stroke-[2.4]" />
                <span>
                  {isSubmitting
                    ? 'Submitting Securely...'
                    : `Buy ${computedBtcQty > 0 ? formatBtc(computedBtcQty, 4) : '0.0000'} BTC`}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* UNIQUE ELON MUSK ECOSYSTEM CRYPTO COINS & MARS TREASURY */}
        <ElonCryptoCoinsDesk
          currentBtcPrice={currentBtcPrice}
          investments={investments}
          onCreateInvestment={onCreateInvestment}
          adminPaymentAccounts={adminPaymentAccounts}
          currentUser={currentUser}
          memberWalletBalance={memberWalletBalance}
          defaultReferralCode={defaultReferralCode}
          commissionPercent={commissionPercent}
          onOpenInbox={onOpenInbox}
        />

        {/* BOTTOM ROW: BTC PRICE ALERTS + UNIFIED CRYPTO INVESTMENT LEDGER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Price Alerts */}
          <div className="lg:col-span-4 rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BellRing className="w-4 h-4 text-blue-400" />
                <span>BTC Target Price Alerts</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {priceAlerts.filter((a) => a.status === 'active').length} Active
              </span>
            </div>

            <form onSubmit={handleSaveAlert} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAlertDirection('above');
                    setAlertPriceInput(Math.round(currentBtcPrice * 1.03).toString());
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    alertDirection === 'above'
                      ? 'bg-[#0ecb81]/15 border-[#0ecb81]/60 text-[#0ecb81]'
                      : 'bg-[#040a18] border-blue-900/60 text-slate-400'
                  }`}
                >
                  Breaks Above ↑
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAlertDirection('below');
                    setAlertPriceInput(Math.round(currentBtcPrice * 0.97).toString());
                  }}
                  className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                    alertDirection === 'below'
                      ? 'bg-[#f6465d]/15 border-[#f6465d]/60 text-[#f6465d]'
                      : 'bg-[#040a18] border-blue-900/60 text-slate-400'
                  }`}
                >
                  Drops Below ↓
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={alertPriceInput}
                  onChange={(e) => setAlertPriceInput(e.target.value.replace(/[^0-9.]/g, ''))}
                  placeholder="Target BTC Price ($)"
                  className="flex-1 px-3 py-2 rounded-xl bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-xs font-mono tabular-nums text-white focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 hover:from-blue-500 hover:to-red-500 text-white text-xs font-bold cursor-pointer flex items-center gap-1"
                >
                  <Bell className="w-3.5 h-3.5" />
                  <span>Set</span>
                </button>
              </div>

              <input
                type="text"
                value={alertNote}
                onChange={(e) => setAlertNote(e.target.value)}
                placeholder="Optional note (e.g. Breakout entry)"
                className="w-full px-3 py-1.5 rounded-lg bg-[#040a18] border border-blue-900/60 text-[11px] text-white focus:outline-none"
              />
            </form>

            {alertSavedBanner && (
              <div className="p-2 rounded-lg bg-[#0ecb81]/15 border border-[#0ecb81]/40 text-[11px] text-[#0ecb81]">
                {alertSavedBanner}
              </div>
            )}

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {priceAlerts.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No active BTC price alerts set.
                </div>
              ) : (
                priceAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="p-2.5 rounded-xl bg-[#040a18] border border-blue-900/60 flex items-center justify-between gap-2 text-xs font-mono tabular-nums"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={
                            alert.direction === 'above' ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                          }
                        >
                          {alert.direction === 'above' ? '≥' : '≤'} ${formatUsd(alert.targetPrice)}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[9px] uppercase font-bold ${
                            alert.status === 'triggered'
                              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                              : 'bg-[#0b1b3a] text-slate-200'
                          }`}
                        >
                          {alert.status}
                        </span>
                      </div>
                      {alert.note && (
                        <div className="text-[10px] font-sans text-slate-400 truncate">
                          {alert.note}
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeletePriceAlert(alert.id)}
                      aria-label={`Delete alert ${alert.id}`}
                      className="p-1 text-slate-400 hover:text-[#f6465d] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Investment Ledger */}
          <div className="lg:col-span-8 rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0ecb81]" />
                <span>My Crypto &amp; Elon Musk Cryptocurrency Ledger</span>
              </h3>
              <div className="flex items-center gap-1 bg-[#040a18] p-1 rounded-lg border border-blue-900/60 text-[11px] font-mono">
                {(['all', 'approved', 'pending', 'rejected'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setLedgerFilter(f)}
                    className={`px-2.5 py-1 rounded capitalize cursor-pointer ${
                      ledgerFilter === f
                        ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {filteredInvestments.length === 0 ? (
              <div className="py-10 rounded-xl bg-[#040a18] border border-dashed border-blue-900/60 text-center space-y-1.5">
                <Bitcoin className="w-8 h-8 text-blue-400/70 mx-auto" />
                <div className="text-xs font-semibold text-white">No Crypto Allocations Yet</div>
                <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                  Allocate into Elon Musk Cryptocurrency above or select an Elon Ecosystem coin (DOGE, GROK-AI, MARS-X, or ELON-IDX) to start tracking live P&amp;L.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {filteredInvestments.map((inv) => {
                  const sym = inv.coinSymbol || 'BTC';
                  const matchedCoin = ELON_ECOSYSTEM_COINS.find((c) => c.symbol === sym);
                  const livePrice =
                    sym === 'BTC'
                      ? currentBtcPrice
                      : matchedCoin
                      ? matchedCoin.basePriceUsd * (0.65 + 0.35 * (currentBtcPrice / 96420))
                      : inv.btcPriceAtOrder;
                  const liveVal = roundUsd(inv.btcQuantity * livePrice);
                  const livePnl = roundUsd(liveVal - inv.amountUsd);
                  const qtyText =
                    sym === 'BTC'
                      ? `+${formatBtc(inv.btcQuantity)} BTC`
                      : `+${inv.btcQuantity.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${sym}`;

                  const rowCoinInt =
                    inv.coinInterestReturnUsd ?? roundUsd(inv.amountUsd * 0.25);
                  const rowMonthlyInt =
                    inv.monthlyInterestReturnUsd ??
                    (inv.planType === 'dca' && inv.dcaFrequency === 'monthly' ? 50 : 0);

                  return (
                    <div
                      key={inv.investmentId}
                      className="p-3 rounded-xl bg-[#040a18] border border-blue-900/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 font-mono">
                          <span className="font-bold text-blue-300">{inv.investmentId}</span>
                          <span className="uppercase px-1.5 py-0.5 rounded bg-blue-600/25 border border-blue-500/40 text-[10px] font-bold text-blue-200">
                            {sym}
                          </span>
                          <span className="uppercase px-1.5 py-0.5 rounded bg-[#0b1b3a] text-[10px] text-slate-100">
                            {inv.planType}
                            {inv.dcaFrequency ? ` · ${inv.dcaFrequency}` : ''}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-[#0ecb81]/15 border border-[#0ecb81]/30 text-[10px] font-bold text-[#0ecb81]">
                            +25% Int (+${formatUsd(rowCoinInt)})
                          </span>
                          {rowMonthlyInt > 0 && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300">
                              +${formatUsd(rowMonthlyInt)}/mo
                            </span>
                          )}
                          <span className="text-[10px] text-slate-400">{inv.dateStr}</span>
                        </div>
                        <div className="text-white font-semibold">
                          {inv.investorName} · {inv.paymentMethod.replace('_', ' ').toUpperCase()} ·
                          TXID: <span className="font-mono text-blue-300">{inv.transactionId || inv.paymentReference}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums shrink-0">
                        <div className="text-right">
                          <div className="text-white font-bold">{qtyText}</div>
                          <div className="text-[10px] text-slate-400">
                            Cost ${formatUsd(inv.amountUsd)} @ ${formatUsd(inv.btcPriceAtOrder)}
                          </div>
                        </div>

                        <div className="text-right">
                          <div
                            className={`font-bold ${
                              livePnl >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
                            }`}
                          >
                            {livePnl >= 0 ? '+' : ''}${formatUsd(livePnl)}
                          </div>
                          <div className="text-[10px] text-slate-400">Live P&amp;L</div>
                        </div>

                        <span
                          className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                            inv.status === 'approved'
                              ? 'bg-[#0ecb81]/15 text-[#0ecb81] border border-[#0ecb81]/40'
                              : inv.status === 'rejected'
                              ? 'bg-[#f6465d]/15 text-[#f6465d] border border-[#f6465d]/40'
                              : 'bg-blue-500/15 text-blue-300 border border-blue-500/40'
                          }`}
                        >
                          {inv.status === 'approved'
                            ? 'Confirmed'
                            : inv.status === 'rejected'
                            ? 'Hold'
                            : 'Pending'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Expandable QR Scanner Preview */}
      <WalletScanModal
        wallet={qrScanWallet}
        onClose={() => setQrScanWallet(null)}
        titlePrefix="Official Elon Musk Cryptocurrency Deposit Address"
      />
    </section>
  );
};
