import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Cpu,
  Flame,
  Layers,
  QrCode,
  Rocket,
  ShieldCheck,
  Sparkles,
  Vault,
  Wallet,
  Zap,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import {
  AdminPaymentAccounts,
  BitcoinInvestmentRecord,
  CompanyWalletRecord,
  OfficialWalletSymbol,
} from '../types';
import { OFFICIAL_COMPANY_WALLETS, mergeCompanyWallets } from '../data/officialWallets';
import {
  formatUsd,
  isValidEmailAddress,
  roundUsd,
  safeFiniteNumber,
} from '../utils/safeStorage';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { WalletQRCode, WalletScanModal } from './WalletQRCode';

export interface ElonEcosystemCoin {
  symbol: string;
  name: string;
  tagline: string;
  networkLabel: string;
  walletSymbol: OfficialWalletSymbol;
  basePriceUsd: number;
  change24hPct: number;
  catalystNote: string;
  xPaymentsScore: number;
  teslaUtilityScore: number;
  marsAiScore: number;
  sparkAnchors: number[];
  isBasket?: boolean;
  basketWeights?: Array<{ symbol: string; pct: number }>;
}

export const ELON_ECOSYSTEM_COINS: ElonEcosystemCoin[] = [
  {
    symbol: 'DOGE',
    name: 'Dogecoin',
    tagline: "The People's Currency · X Money & Tesla Merch Rail",
    networkLabel: 'Dogecoin Mainnet',
    walletSymbol: 'DOGE',
    basePriceUsd: 0.3842,
    change24hPct: 8.64,
    catalystNote:
      'Primary micro-tipping, Tesla Shop checkout currency, and rumored X Money peer-to-peer payment layer.',
    xPaymentsScore: 98,
    teslaUtilityScore: 94,
    marsAiScore: 86,
    sparkAnchors: [0.338, 0.344, 0.351, 0.347, 0.362, 0.371, 0.368, 0.379, 0.3842],
  },
  {
    symbol: 'GROK-AI',
    name: 'xAI Colossus Compute',
    tagline: 'Memphis 200k-GPU Supercluster · Neural Inference Credit',
    networkLabel: 'ERC-20 / BEP-20 Compute Index',
    walletSymbol: 'ETH',
    basePriceUsd: 18.65,
    change24hPct: 12.4,
    catalystNote:
      'Tracks demand for xAI Grok frontier model inference bandwidth and enterprise API cluster capacity.',
    xPaymentsScore: 84,
    teslaUtilityScore: 88,
    marsAiScore: 99,
    sparkAnchors: [15.4, 15.9, 16.3, 16.1, 17.0, 17.5, 17.8, 18.2, 18.65],
  },
  {
    symbol: 'MARS-X',
    name: 'Mars Colony Reserve',
    tagline: 'Starship Interplanetary Settlement & Orbital Freight',
    networkLabel: 'Solana High-Speed SPL',
    walletSymbol: 'SOL',
    basePriceUsd: 112.5,
    change24hPct: 6.82,
    catalystNote:
      'Simulated multi-planetary treasury credit aligned with Starship payload milestones and Starlink global coverage.',
    xPaymentsScore: 76,
    teslaUtilityScore: 82,
    marsAiScore: 97,
    sparkAnchors: [101.2, 103.5, 104.8, 103.9, 106.4, 108.1, 109.7, 111.3, 112.5],
  },
  {
    symbol: 'DOGE-GOV',
    name: 'D.O.G.E. Efficiency Index',
    tagline: 'Department of Gov Efficiency · Zero-Bureaucracy Token',
    networkLabel: 'Ethereum / USDT Treasury Rail',
    walletSymbol: 'USDT',
    basePriceUsd: 1.42,
    change24hPct: 5.18,
    catalystNote:
      'Benchmark asset tracking federal spending reduction alerts, real-time treasury transparency, and open-audit rails.',
    xPaymentsScore: 90,
    teslaUtilityScore: 74,
    marsAiScore: 81,
    sparkAnchors: [1.31, 1.33, 1.35, 1.34, 1.37, 1.38, 1.4, 1.41, 1.42],
  },
  {
    symbol: 'SOL',
    name: 'Solana Velocity Rail',
    tagline: 'Sub-Second Consumer Throughput & DePIN Infrastructure',
    networkLabel: 'Solana Mainnet (SPL)',
    walletSymbol: 'SOL',
    basePriceUsd: 242.8,
    change24hPct: 4.95,
    catalystNote:
      'Ultra-low latency smart contract network powering satellite telemetry, AI agents, and high-frequency payments.',
    xPaymentsScore: 85,
    teslaUtilityScore: 79,
    marsAiScore: 91,
    sparkAnchors: [226, 229, 231, 228, 235, 237, 239, 241, 242.8],
  },
  {
    symbol: 'ELON-IDX',
    name: 'Elon 4-Coin Index Basket',
    tagline: 'Single-Ticket Multi-Asset Bundle (DOGE + GROK + MARS + GOV)',
    networkLabel: 'Multi-Chain Treasury Vault',
    walletSymbol: 'BTC',
    basePriceUsd: 100.0,
    change24hPct: 9.21,
    catalystNote:
      'Instant diversified exposure weighted 40% DOGE, 25% GROK-AI, 20% MARS-X, and 15% DOGE-GOV with one Transaction ID.',
    xPaymentsScore: 95,
    teslaUtilityScore: 91,
    marsAiScore: 96,
    sparkAnchors: [89.4, 91.2, 92.8, 92.1, 94.5, 96.3, 97.8, 98.9, 100.0],
    isBasket: true,
    basketWeights: [
      { symbol: 'DOGE', pct: 40 },
      { symbol: 'GROK-AI', pct: 25 },
      { symbol: 'MARS-X', pct: 20 },
      { symbol: 'DOGE-GOV', pct: 15 },
    ],
  },
];

function scoreToWidthClass(score: number): string {
  if (score >= 95) return 'w-[96%]';
  if (score >= 90) return 'w-[90%]';
  if (score >= 85) return 'w-[85%]';
  if (score >= 80) return 'w-[80%]';
  if (score >= 70) return 'w-[72%]';
  return 'w-[65%]';
}

interface ElonCryptoCoinsDeskProps {
  currentBtcPrice: number;
  investments: BitcoinInvestmentRecord[];
  onCreateInvestment: (record: BitcoinInvestmentRecord) => boolean;
  adminPaymentAccounts: AdminPaymentAccounts;
  currentUser: MemberAccountSnapshot | null;
  memberWalletBalance: number;
  defaultReferralCode: string;
  commissionPercent: number;
  onOpenInbox: () => void;
}

export const ElonCryptoCoinsDesk: React.FC<ElonCryptoCoinsDeskProps> = ({
  currentBtcPrice,
  investments,
  onCreateInvestment,
  adminPaymentAccounts,
  currentUser,
  memberWalletBalance,
  defaultReferralCode,
  commissionPercent,
  onOpenInbox,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('DOGE');
  const [planType, setPlanType] = useState<'spot' | 'dca' | 'vault'>('spot');
  const [dcaFrequency, setDcaFrequency] = useState<'monthly' | 'weekly' | 'biweekly'>('monthly');
  const [usdInput, setUsdInput] = useState<string>('500');
  const [paymentMethod, setPaymentMethod] = useState<'btc_wallet' | 'member_wallet' | 'wire'>(
    'btc_wallet'
  );
  const [transactionId, setTransactionId] = useState<string>('');
  const [investorName, setInvestorName] = useState<string>(currentUser?.displayName || '');
  const [investorEmail, setInvestorEmail] = useState<string>(currentUser?.email || '');
  const [confirmKeyword, setConfirmKeyword] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<BitcoinInvestmentRecord | null>(null);
  const [copiedAddr, setCopiedAddr] = useState<boolean>(false);
  const [qrModalWallet, setQrModalWallet] = useState<CompanyWalletRecord | null>(null);

  const selectedCoin = useMemo(
    () =>
      ELON_ECOSYSTEM_COINS.find((c) => c.symbol === selectedSymbol) ||
      ELON_ECOSYSTEM_COINS[0],
    [selectedSymbol]
  );

  // Scale coin prices smoothly with live BTC simulator ratio so all coins tick organically
  const btcBetaRatio = currentBtcPrice / 96420;
  const getLiveCoinPrice = (coin: ElonEcosystemCoin): number => {
    const raw = coin.basePriceUsd * (0.65 + 0.35 * btcBetaRatio);
    return coin.basePriceUsd < 2 ? Math.round(raw * 10000) / 10000 : roundUsd(raw);
  };

  const liveSelectedPrice = getLiveCoinPrice(selectedCoin);

  const sparkData = useMemo(() => {
    return selectedCoin.sparkAnchors.map((val, i) => ({
      step: `T-${selectedCoin.sparkAnchors.length - 1 - i}`,
      price:
        selectedCoin.basePriceUsd < 2
          ? Math.round(val * (0.75 + 0.25 * btcBetaRatio) * 10000) / 10000
          : roundUsd(val * (0.75 + 0.25 * btcBetaRatio)),
    }));
  }, [selectedCoin, btcBetaRatio]);

  // Resolve Official Company Deposit Wallet matching the selected coin
  const depositWallet = useMemo<CompanyWalletRecord>(() => {
    const merged = mergeCompanyWallets(adminPaymentAccounts.companyWallets);
    return (
      merged.find((w) => w.symbol === selectedCoin.walletSymbol) ||
      OFFICIAL_COMPANY_WALLETS.find((w) => w.symbol === selectedCoin.walletSymbol) ||
      OFFICIAL_COMPANY_WALLETS[0]
    );
  }, [adminPaymentAccounts.companyWallets, selectedCoin.walletSymbol]);

  const parsedUsd = useMemo(() => {
    const num = safeFiniteNumber(usdInput, 0);
    return num > 0 ? roundUsd(num) : 0;
  }, [usdInput]);

  const estimatedUnits = useMemo(() => {
    if (parsedUsd <= 0 || liveSelectedPrice <= 0) return 0;
    return Math.round((parsedUsd / liveSelectedPrice) * 10000) / 10000;
  }, [parsedUsd, liveSelectedPrice]);

  const elonCoinInterestUsd = roundUsd(parsedUsd * 0.25);
  const elonCoinInterestUnits = Math.round(estimatedUnits * 0.25 * 10000) / 10000;
  const elonMonthlyInterestUsd = planType === 'dca' && dcaFrequency === 'monthly' ? 50 : 0;
  const elonProjectedReturnUsd = roundUsd(
    parsedUsd + elonCoinInterestUsd + elonMonthlyInterestUsd
  );

  // Summarize user's non-BTC Elon coin holdings
  const elonHoldingsSummary = useMemo(() => {
    const nonBtc = investments.filter(
      (i) => i.status !== 'rejected' && (i.coinSymbol || 'BTC') !== 'BTC'
    );
    const totalInvested = roundUsd(nonBtc.reduce((s, r) => s + r.amountUsd, 0));
    const currentValue = roundUsd(
      nonBtc.reduce((s, r) => {
        const coin = ELON_ECOSYSTEM_COINS.find((c) => c.symbol === r.coinSymbol);
        const px = coin ? getLiveCoinPrice(coin) : r.btcPriceAtOrder;
        return s + r.btcQuantity * px;
      }, 0)
    );
    return {
      count: nonBtc.length,
      totalInvested,
      currentValue,
    };
  }, [investments, btcBetaRatio]);

  const handleCopyAddress = () => {
    if (!depositWallet.address) return;
    navigator.clipboard.writeText(depositWallet.address);
    setCopiedAddr(true);
    window.setTimeout(() => setCopiedAddr(false), 2000);
  };

  const handleSubmitElonCoin = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedRecord(null);

    if (parsedUsd < 50) {
      setFormError('Minimum Elon Ecosystem coin allocation is $50.00 USD.');
      return;
    }
    if (parsedUsd > 10_000_000) {
      setFormError('Maximum single automated ticket is $10,000,000 USD.');
      return;
    }

    const effName = (investorName || currentUser?.displayName || '').trim();
    const effEmail = (investorEmail || currentUser?.email || '').trim();
    if (effName.length < 2) {
      setFormError('Please enter your investor full name.');
      return;
    }
    if (!isValidEmailAddress(effEmail)) {
      setFormError('Please enter a valid receipt email address.');
      return;
    }

    if (paymentMethod === 'member_wallet') {
      if (!currentUser) {
        setFormError('Sign in to your Member Account to pay with Member Wallet Balance.');
        return;
      }
      if (memberWalletBalance < parsedUsd) {
        setFormError(
          `Insufficient approved Member Wallet balance ($${formatUsd(
            memberWalletBalance
          )} available vs $${formatUsd(parsedUsd)} required).`
        );
        return;
      }
    }

    const trimmedTxId = transactionId.trim();
    if (trimmedTxId.length < 4) {
      setFormError(
        paymentMethod === 'member_wallet'
          ? 'Enter a Transaction ID (min 4 chars) or tap Generate Auto-ID.'
          : `Enter your ${selectedCoin.symbol} Transaction ID (minimum 4 characters) before confirming.`
      );
      return;
    }

    if (confirmKeyword.trim() !== 'CONFIRM') {
      setFormError('Type CONFIRM in uppercase to authorize this crypto coin allocation.');
      return;
    }

    const now = new Date();
    const record: BitcoinInvestmentRecord = {
      investmentId: `${selectedCoin.symbol.replace(/[^A-Z]/g, '').slice(0, 4)}-${Date.now()
        .toString()
        .slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      coinSymbol: selectedCoin.symbol,
      coinName: selectedCoin.name,
      planType,
      orderMode: 'market',
      amountUsd: parsedUsd,
      btcPriceAtOrder: liveSelectedPrice,
      btcQuantity: estimatedUnits,
      paymentMethod,
      transactionId: trimmedTxId,
      paymentReference: trimmedTxId,
      btcDestinationAddress: depositWallet.address,
      investorName: effName,
      investorEmail: effEmail,
      coinInterestRatePercent: 25,
      coinInterestReturnUsd: elonCoinInterestUsd,
      monthlyInterestReturnUsd: elonMonthlyInterestUsd,
      projectedTotalReturnUsd: elonProjectedReturnUsd,
      ...(planType === 'dca' ? { dcaFrequency } : {}),
      ...(defaultReferralCode
        ? {
            referralCodeUsed: defaultReferralCode,
            referralCommissionPercent: commissionPercent,
            referralCommissionAmount: roundUsd(parsedUsd * (commissionPercent / 100)),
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

    const ok = onCreateInvestment(record);
    if (!ok) {
      setFormError('Could not process allocation. Check your wallet balance and try again.');
      return;
    }

    setSubmittedRecord(record);
    setTransactionId('');
    setConfirmKeyword('');
  };

  return (
    <div
      id="elon-crypto-coins"
      className="rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-6 space-y-5 shadow-xl shadow-blue-950/30"
    >
      {/* Unique Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-blue-900/60 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 flex items-center justify-center text-white shadow-lg">
              <Rocket className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Elon Musk Ecosystem Crypto Coins &amp; Mars Treasury
                </h2>
                <span className="px-2 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-red-200 text-[10px] font-mono font-bold">
                  UNIQUE MULTI-COIN DESK
                </span>
                <span className="px-2 py-0.5 rounded bg-[#0ecb81]/15 border border-[#0ecb81]/40 text-[#0ecb81] text-[10px] font-mono font-bold">
                  25% ALL COINS + $50/MO MONTHLY
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Every coin earns 25% Coin Interest, plus an extra +$50.00/mo fixed interest return on Monthly Investment plans.
              </p>
            </div>
          </div>
        </div>

        {/* Mini Elon Portfolio Counter */}
        <div className="flex items-center gap-4 px-3.5 py-2 rounded-xl bg-[#040a18] border border-blue-900/60 text-xs font-mono tabular-nums shrink-0">
          <div>
            <div className="text-[10px] text-slate-400">Elon Coins Positions</div>
            <div className="text-white font-bold">{elonHoldingsSummary.count} Active</div>
          </div>
          <div className="h-6 w-px bg-blue-900/60" />
          <div>
            <div className="text-[10px] text-slate-400">Live Value</div>
            <div className="text-[#0ecb81] font-bold">
              ${formatUsd(elonHoldingsSummary.currentValue)}
            </div>
          </div>
        </div>
      </div>

      {/* 6 Unique Selectable Coin Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {ELON_ECOSYSTEM_COINS.map((coin) => {
          const active = coin.symbol === selectedSymbol;
          const livePx = getLiveCoinPrice(coin);
          return (
            <button
              key={coin.symbol}
              type="button"
              onClick={() => {
                setSelectedSymbol(coin.symbol);
                setFormError(null);
              }}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                active
                  ? 'bg-gradient-to-br from-blue-950/95 via-[#091b3d] to-red-950/35 border-blue-400 shadow-lg shadow-blue-950/50'
                  : 'bg-[#040a18] border-blue-900/60 hover:border-blue-600/70'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-white">{coin.symbol}</span>
                    <span className="px-1.5 py-0.5 rounded bg-[#0ecb81]/15 border border-[#0ecb81]/40 text-[#0ecb81] text-[9px] font-mono font-bold">
                      +25% Int
                    </span>
                    {coin.isBasket && (
                      <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-blue-600 to-red-600 text-white text-[9px] font-mono font-bold">
                        4-IN-1 BUNDLE
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold text-blue-300 truncate">{coin.name}</div>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <div className="text-sm font-bold text-white">
                    ${coin.basePriceUsd < 2 ? livePx.toFixed(4) : formatUsd(livePx)}
                  </div>
                  <div className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#0ecb81]">
                    <ArrowUpRight className="w-3 h-3" />+{coin.change24hPct.toFixed(2)}%
                  </div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-1">{coin.tagline}</p>
            </button>
          );
        })}
      </div>

      {/* Interactive Split: Selected Coin Ecosystem Radar + Sparkline (Left 7) | Direct Buy Ticket (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* LEFT: UNIQUE ELON ECOSYSTEM CATALYST & UTILITY RADAR */}
        <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-red-400" />
                <h3 className="text-base font-bold text-white">
                  {selectedCoin.name} ({selectedCoin.symbol})
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">{selectedCoin.networkLabel}</p>
            </div>
            <div className="text-right font-mono tabular-nums">
              <div className="text-xl font-bold text-blue-300">
                ${selectedCoin.basePriceUsd < 2 ? liveSelectedPrice.toFixed(4) : formatUsd(liveSelectedPrice)}
              </div>
              <div className="text-[11px] text-[#0ecb81]">24h +{selectedCoin.change24hPct}%</div>
            </div>
          </div>

          {/* Mini Recharts Sparkline */}
          <div className="h-32 w-full rounded-xl bg-[#08142b]/80 border border-blue-900/50 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData} margin={{ top: 6, right: 6, left: 6, bottom: 2 }}>
                <defs>
                  <linearGradient id="elonCoinSparkFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.04} />
                  </linearGradient>
                </defs>
                <Tooltip
                  formatter={(v) => [
                    `$${Number(v ?? 0).toLocaleString(undefined, { maximumFractionDigits: 4 })}`,
                    selectedCoin.symbol,
                  ]}
                  contentStyle={{
                    backgroundColor: '#08142b',
                    borderColor: '#1d4ed8',
                    borderRadius: '0.5rem',
                    fontSize: '11px',
                    color: '#f8fafc',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#60a5fa"
                  strokeWidth={2}
                  fill="url(#elonCoinSparkFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          {/* Catalyst & Basket Weightings */}
          <div className="p-3 rounded-xl bg-[#08142b]/90 border border-blue-900/50 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-blue-300">
              <Cpu className="w-3.5 h-3.5" />
              <span>Elon Ecosystem Catalyst Brief</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{selectedCoin.catalystNote}</p>

            {selectedCoin.isBasket && selectedCoin.basketWeights && (
              <div className="pt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {selectedCoin.basketWeights.map((w) => (
                  <div
                    key={w.symbol}
                    className="px-2.5 py-1.5 rounded-lg bg-[#040a18] border border-blue-800/60 text-xs font-mono"
                  >
                    <div className="text-slate-400 text-[10px]">{w.symbol}</div>
                    <div className="text-white font-bold">{w.pct}% Weight</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Unique 3-Axis Utility Alignment Bars */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-blue-400" />
              <span>Ecosystem Synergy Index</span>
            </div>
            {[
              {
                label: 'X Payments Rail Readiness',
                score: selectedCoin.xPaymentsScore,
                barClass: 'from-blue-500 to-cyan-400',
              },
              {
                label: 'Tesla & Merch Checkout Utility',
                score: selectedCoin.teslaUtilityScore,
                barClass: 'from-blue-600 to-red-500',
              },
              {
                label: 'SpaceX / xAI Frontier Synergy',
                score: selectedCoin.marsAiScore,
                barClass: 'from-indigo-500 to-emerald-400',
              },
            ].map((axis) => (
              <div key={axis.label} className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-300">{axis.label}</span>
                  <span className="font-mono font-bold text-blue-300">{axis.score}/100</span>
                </div>
                <div className="h-2 w-full rounded-full bg-[#0b1b3a] overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${axis.barClass} ${scoreToWidthClass(
                      axis.score
                    )} transition-all duration-300`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT: MISTAKE-PROOF ELON COIN ORDER TICKET */}
        <div className="lg:col-span-5 p-4 sm:p-5 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-3.5">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#08142b] border border-blue-900/60">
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
                    setFormError(null);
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
              <div className="p-2.5 rounded-xl bg-[#08142b] border border-blue-900/60 flex items-center justify-between gap-2 text-xs">
                <span className="text-slate-300 font-semibold">Schedule</span>
                <div className="flex items-center gap-1">
                  {(['monthly', 'weekly', 'biweekly'] as const).map((freq) => (
                    <button
                      key={freq}
                      type="button"
                      onClick={() => setDcaFrequency(freq)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-mono capitalize cursor-pointer ${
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
                      Monthly Investment Active: Earns <strong>+$50.00/mo</strong> fixed monthly interest + <strong>25% {selectedCoin.symbol} bonus</strong>.
                    </>
                  ) : (
                    <>
                      Select <strong>Monthly</strong> above to unlock the <strong>+$50.00/mo</strong> fixed monthly interest alongside 25% coin interest.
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
                Mars Treasury Vault earns <strong>25% Coin Interest</strong> (switch to Monthly Plan for an extra <strong>+$50/mo</strong> return).
              </span>
            </div>
          )}

          <form onSubmit={handleSubmitElonCoin} className="space-y-3">
            {/* USD Input + Quick Chips */}
            <div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                <span>Allocate Amount (USD)</span>
                <span className="font-mono text-blue-300">
                  Est: {estimatedUnits.toLocaleString()} {selectedCoin.symbol}
                </span>
              </div>
              <input
                type="text"
                inputMode="decimal"
                value={usdInput}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[^0-9.]/g, '');
                  setUsdInput(clean);
                  setFormError(null);
                }}
                placeholder="500.00"
                className="w-full px-3 py-2 rounded-xl bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-sm font-mono tabular-nums text-white focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {[250, 500, 1000, 5000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      setUsdInput(String(amt));
                      setFormError(null);
                    }}
                    className="flex-1 py-1 px-2 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/60 text-[11px] font-mono text-slate-200 cursor-pointer"
                  >
                    ${amt.toLocaleString()}
                  </button>
                ))}
              </div>
            </div>

            {/* Settlement Channel */}
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: 'btc_wallet' as const, label: `${selectedCoin.walletSymbol} Wallet` },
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
                  className={`py-1.5 px-2 rounded-xl border text-[11px] font-bold cursor-pointer transition-colors ${
                    paymentMethod === m.id
                      ? 'bg-blue-900/50 border-blue-500 text-white'
                      : 'bg-[#08142b] border-blue-900/60 text-slate-400 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {paymentMethod === 'btc_wallet' && (
              <div className="p-2.5 rounded-xl bg-[#08142b] border border-blue-900/60 flex items-start gap-2.5">
                <WalletQRCode
                  address={depositWallet.address}
                  label={depositWallet.name}
                  size={56}
                  onExpand={() => setQrModalWallet(depositWallet)}
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="text-[11px] font-bold text-blue-300">{depositWallet.name}</div>
                  <div className="text-[10px] font-mono text-white break-all select-all">
                    {depositWallet.address}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0b1b3a] text-[10px] font-mono text-slate-200 cursor-pointer"
                    >
                      {copiedAddr ? <Check className="w-3 h-3 text-[#0ecb81]" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedAddr ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setQrModalWallet(depositWallet)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#0b1b3a] text-[10px] font-mono text-blue-300 cursor-pointer"
                    >
                      <QrCode className="w-3 h-3" />
                      <span>QR</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'member_wallet' && (
              <div className="p-2.5 rounded-xl bg-[#08142b] border border-blue-900/60 flex items-center justify-between text-xs">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-[#0ecb81]" />
                  Approved Balance:
                </span>
                <span className="font-mono font-bold text-white">
                  ${formatUsd(memberWalletBalance)}
                </span>
              </div>
            )}

            {/* Explicit Transaction ID */}
            <div>
              <div className="flex items-center justify-between text-[11px] mb-1">
                <label htmlFor="elon-coin-txid" className="font-semibold text-slate-300">
                  Transaction ID
                </label>
                {paymentMethod === 'member_wallet' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setTransactionId(`TXN-${selectedCoin.symbol}-${Date.now().toString().slice(-6)}`);
                      setFormError(null);
                    }}
                    className="text-blue-300 hover:underline font-mono cursor-pointer"
                  >
                    Generate Auto-ID
                  </button>
                ) : (
                  <span className="font-mono text-blue-300">Required</span>
                )}
              </div>
              <input
                id="elon-coin-txid"
                type="text"
                value={transactionId}
                onChange={(e) => {
                  setTransactionId(e.target.value);
                  setFormError(null);
                }}
                placeholder={`Enter ${selectedCoin.symbol} Transaction ID...`}
                className="w-full px-3 py-2 rounded-xl bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-xs font-mono text-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={investorName}
                onChange={(e) => {
                  setInvestorName(e.target.value);
                  setFormError(null);
                }}
                placeholder="Investor Full Name"
                className="px-3 py-2 rounded-xl bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-xs text-white focus:outline-none"
              />
              <input
                type="email"
                value={investorEmail}
                onChange={(e) => {
                  setInvestorEmail(e.target.value);
                  setFormError(null);
                }}
                placeholder="Receipt Email"
                className="px-3 py-2 rounded-xl bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-xs text-white focus:outline-none"
              />
            </div>

            {/* Live 25% Coin Interest & $50 Monthly Return Calculator */}
            <div className="p-2.5 rounded-xl bg-[#08142b] border border-[#0ecb81]/40 space-y-1 text-[11px] font-mono tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">25% {selectedCoin.symbol} Interest:</span>
                <span className="text-[#0ecb81] font-bold">
                  +${formatUsd(elonCoinInterestUsd)} (+{elonCoinInterestUnits.toLocaleString()} {selectedCoin.symbol})
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Monthly Investment Return:</span>
                <span className={elonMonthlyInterestUsd > 0 ? 'text-[#0ecb81] font-bold' : 'text-blue-300'}>
                  {elonMonthlyInterestUsd > 0
                    ? '+$50.00 / mo'
                    : '$0.00 (Choose Monthly +$50)'}
                </span>
              </div>
              <div className="pt-1 border-t border-blue-900/60 flex items-center justify-between text-xs">
                <span className="text-slate-200 font-semibold">Projected Return Value:</span>
                <span className="text-white font-bold">${formatUsd(elonProjectedReturnUsd)}</span>
              </div>
            </div>

            <div className="p-2 rounded-xl bg-[#08142b] border border-blue-500/40 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-blue-300 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" />
                  Zero-Mistake Check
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
                placeholder="Type CONFIRM to execute"
                className="w-full px-2.5 py-1.5 rounded-lg bg-[#040a18] border border-blue-900/60 focus:border-blue-500 text-xs font-mono text-white focus:outline-none"
              />
            </div>

            {formError && (
              <div className="p-2 rounded-xl bg-[#f6465d]/15 border border-[#f6465d]/50 text-xs text-[#f6465d] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            {submittedRecord && (
              <div className="p-3 rounded-xl bg-[#0ecb81]/15 border border-[#0ecb81]/50 text-xs text-[#0ecb81] space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {submittedRecord.coinName} Order {submittedRecord.investmentId} Logged!
                  </span>
                </div>
                <p className="text-slate-100 text-[11px]">
                  {submittedRecord.btcQuantity.toLocaleString()} {submittedRecord.coinSymbol} ($
                  {formatUsd(submittedRecord.amountUsd)}) · +25% Int (+$
                  {formatUsd(submittedRecord.coinInterestReturnUsd || 0)})
                  {(submittedRecord.monthlyInterestReturnUsd || 0) > 0
                    ? ` + $${formatUsd(submittedRecord.monthlyInterestReturnUsd || 0)}/mo`
                    : ''}{' '}
                  · TXID:{' '}
                  <span className="font-mono text-blue-300">{submittedRecord.transactionId}</span>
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
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
            >
              <Zap className="w-4 h-4" />
              <span>
                Buy {estimatedUnits > 0 ? estimatedUnits.toLocaleString() : '0'}{' '}
                {selectedCoin.symbol}
              </span>
            </button>
          </form>
        </div>
      </div>

      <WalletScanModal
        wallet={qrModalWallet}
        onClose={() => setQrModalWallet(null)}
        titlePrefix={`${selectedCoin.name} Official Deposit Address`}
      />
    </div>
  );
};
