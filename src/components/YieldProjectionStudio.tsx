import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Calculator,
  CalendarClock,
  CheckCircle2,
  Coins,
  Sparkles,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ELON_ECOSYSTEM_COINS } from './ElonCryptoCoinsDesk';
import { formatUsd, roundUsd, safeFiniteNumber } from '../utils/safeStorage';

interface YieldProjectionStudioProps {
  currentBtcPrice: number;
  onApplyToBtcTicket: (amountUsd: number, includeMonthly: boolean) => void;
  onJumpToElonCoins: () => void;
  onClose: () => void;
}

interface ProjectionPoint {
  monthLabel: string;
  principalUsd: number;
  totalProjectedUsd: number;
  interestEarnedUsd: number;
}

const HORIZON_OPTIONS = [1, 3, 6, 12] as const;

const ProjectionTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: ProjectionPoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="p-3 rounded-xl bg-[#08142b]/95 border border-blue-700/70 shadow-2xl text-xs font-mono tabular-nums space-y-1 min-w-[185px]">
      <div className="font-bold text-white border-b border-blue-900/60 pb-1">
        {pt.monthLabel}
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-400">Principal:</span>
        <span className="text-blue-300">${formatUsd(pt.principalUsd)}</span>
      </div>
      <div className="flex items-center justify-between gap-3">
        <span className="text-slate-400">Total Interest:</span>
        <span className="text-[#0ecb81]">+${formatUsd(pt.interestEarnedUsd)}</span>
      </div>
      <div className="flex items-center justify-between gap-3 pt-1 border-t border-blue-900/60">
        <span className="text-slate-200 font-semibold">Payout Value:</span>
        <span className="text-white font-bold">${formatUsd(pt.totalProjectedUsd)}</span>
      </div>
    </div>
  );
};

export const YieldProjectionStudio: React.FC<YieldProjectionStudioProps> = ({
  currentBtcPrice,
  onApplyToBtcTicket,
  onJumpToElonCoins,
  onClose,
}) => {
  const [selectedSymbol, setSelectedSymbol] = useState<string>('BTC');
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [horizonMonths, setHorizonMonths] = useState<(typeof HORIZON_OPTIONS)[number]>(6);
  const [includeMonthlyPlan, setIncludeMonthlyPlan] = useState<boolean>(true);
  const [appliedBanner, setAppliedBanner] = useState<string | null>(null);

  const btcBetaRatio = currentBtcPrice / 96420;

  const allAssets = useMemo(() => {
    return [
      {
        symbol: 'BTC',
        name: 'Elon Musk Cryptocurrency',
        livePrice: currentBtcPrice,
        change24hPct: 2.34,
      },
      ...ELON_ECOSYSTEM_COINS.map((c) => {
        const raw = c.basePriceUsd * (0.65 + 0.35 * btcBetaRatio);
        return {
          symbol: c.symbol,
          name: c.name,
          livePrice: c.basePriceUsd < 2 ? Math.round(raw * 10000) / 10000 : roundUsd(raw),
          change24hPct: c.change24hPct,
        };
      }),
    ];
  }, [currentBtcPrice, btcBetaRatio]);

  const activeAsset = useMemo(
    () => allAssets.find((a) => a.symbol === selectedSymbol) || allAssets[0],
    [allAssets, selectedSymbol]
  );

  const parsedPrincipal = useMemo(() => {
    const num = safeFiniteNumber(amountInput, 0);
    return num >= 50 ? roundUsd(num) : num > 0 ? roundUsd(num) : 0;
  }, [amountInput]);

  const metrics = useMemo(() => {
    const baseDeposit = Math.max(parsedPrincipal, 0);
    // Single-ticket principal vs recurring monthly contributions if Monthly Plan is enabled
    const totalPrincipal = includeMonthlyPlan
      ? roundUsd(baseDeposit * horizonMonths)
      : roundUsd(baseDeposit);
    const coinInterest25Usd = roundUsd(totalPrincipal * 0.25);
    const monthlyBonusUsd = includeMonthlyPlan ? roundUsd(50 * horizonMonths) : 0;
    const totalInterestUsd = roundUsd(coinInterest25Usd + monthlyBonusUsd);
    const totalProjectedUsd = roundUsd(totalPrincipal + totalInterestUsd);
    const effectiveRoiPct =
      totalPrincipal > 0 ? Math.round((totalInterestUsd / totalPrincipal) * 1000) / 10 : 0;

    const baseCoinQty =
      activeAsset.livePrice > 0 ? totalPrincipal / activeAsset.livePrice : 0;
    const bonusCoinQty =
      activeAsset.livePrice > 0 ? coinInterest25Usd / activeAsset.livePrice : 0;

    return {
      baseDeposit,
      totalPrincipal,
      coinInterest25Usd,
      monthlyBonusUsd,
      totalInterestUsd,
      totalProjectedUsd,
      effectiveRoiPct,
      baseCoinQty,
      bonusCoinQty,
    };
  }, [parsedPrincipal, horizonMonths, includeMonthlyPlan, activeAsset.livePrice]);

  const chartSeries = useMemo<ProjectionPoint[]>(() => {
    const points: ProjectionPoint[] = [];
    for (let m = 1; m <= horizonMonths; m += 1) {
      const principalAtM = includeMonthlyPlan
        ? roundUsd(metrics.baseDeposit * m)
        : roundUsd(metrics.baseDeposit);
      const coinIntAtM = roundUsd(principalAtM * 0.25);
      const monthlyIntAtM = includeMonthlyPlan ? roundUsd(50 * m) : 0;
      const interestAtM = roundUsd(coinIntAtM + monthlyIntAtM);
      points.push({
        monthLabel: `Month ${m}`,
        principalUsd: principalAtM,
        interestEarnedUsd: interestAtM,
        totalProjectedUsd: roundUsd(principalAtM + interestAtM),
      });
    }
    return points;
  }, [horizonMonths, includeMonthlyPlan, metrics.baseDeposit]);

  const formatUnits = (units: number, symbol: string) => {
    if (symbol === 'BTC') return units.toFixed(6);
    if (units >= 100) return units.toLocaleString(undefined, { maximumFractionDigits: 2 });
    return units.toFixed(4);
  };

  const handleApplyOrder = () => {
    const validUsd = Math.max(50, metrics.baseDeposit || 500);
    if (selectedSymbol === 'BTC') {
      onApplyToBtcTicket(validUsd, includeMonthlyPlan);
      setAppliedBanner(
        `Applied $${formatUsd(validUsd)} (${includeMonthlyPlan ? 'Monthly +$50/mo + 25%' : 'Spot +25%'}) to the BTC Order Ticket.`
      );
    } else {
      onJumpToElonCoins();
      setAppliedBanner(
        `Scrolled to Elon Ecosystem Desk — select ${selectedSymbol} with $${formatUsd(validUsd)} to lock in +25%${includeMonthlyPlan ? ' & +$50/mo' : ''}.`
      );
    }
  };

  return (
    <div
      id="yield-projection-studio"
      className="rounded-2xl bg-[#08142b] border border-blue-500/50 p-4 sm:p-6 space-y-5 shadow-2xl shadow-blue-950/40"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-900/60 pb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 text-white flex items-center justify-center shadow-lg shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                25% All-Coin &amp; $50/mo Yield Projection Studio
              </h2>
              <span className="px-2 py-0.5 rounded bg-[#0ecb81]/15 border border-[#0ecb81]/40 text-[#0ecb81] text-[10px] font-mono font-bold">
                LIVE MULTI-COIN SIMULATOR
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Compare 25% interest payouts across Elon Musk Cryptocurrency and all Elon Ecosystem coins, plus see your $50.00/mo compounding trajectory.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="self-start sm:self-center inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#040a18] hover:bg-blue-900/40 border border-blue-800/70 text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          <span>Hide Studio</span>
        </button>
      </div>

      {/* Interactive Controls + Summary Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT CONTROLS (5 cols) */}
        <div className="lg:col-span-5 space-y-4 p-4 rounded-xl bg-[#040a18] border border-blue-900/60">
          {/* Asset Picker */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-mono uppercase tracking-wider text-slate-400 block">
              Select Coin (+25% Interest Eligible)
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-4 gap-1.5">
              {allAssets.map((asset) => {
                const active = asset.symbol === selectedSymbol;
                return (
                  <button
                    key={asset.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedSymbol(asset.symbol);
                      setAppliedBanner(null);
                    }}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-mono font-bold transition-all cursor-pointer truncate ${
                      active
                        ? 'bg-gradient-to-r from-blue-600 to-red-600 border-blue-400 text-white shadow'
                        : 'bg-[#08142b] border-blue-900/60 text-slate-300 hover:border-blue-500/60'
                    }`}
                  >
                    {asset.symbol}
                  </button>
                );
              })}
            </div>
          </div>

          {/* USD Input + Presets */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{includeMonthlyPlan ? 'Monthly Investment (USD/mo)' : 'One-Time Deposit (USD)'}</span>
              <span className="font-mono text-blue-300">Min $50</span>
            </div>
            <div className="relative">
              <input
                type="text"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  const clean = e.target.value.replace(/[^0-9.]/g, '');
                  setAmountInput(clean);
                  setAppliedBanner(null);
                }}
                placeholder="1000"
                className="w-full pl-3 pr-14 py-2.5 rounded-xl bg-[#08142b] border border-blue-900/60 focus:border-blue-500 text-sm font-mono tabular-nums text-white focus:outline-none"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-slate-400">
                USD
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[250, 500, 1000, 5000, 10000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmountInput(String(preset));
                    setAppliedBanner(null);
                  }}
                  className="flex-1 min-w-[54px] py-1 px-2 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/70 text-[11px] font-mono text-slate-200 cursor-pointer"
                >
                  ${preset.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Horizon + Monthly $50 Toggle */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-400 block">Projection Horizon</span>
              <div className="grid grid-cols-4 gap-1 bg-[#08142b] p-1 rounded-xl border border-blue-900/60">
                {HORIZON_OPTIONS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setHorizonMonths(m)}
                    className={`py-1.5 rounded-lg text-[11px] font-mono font-bold cursor-pointer ${
                      horizonMonths === m
                        ? 'bg-blue-600/30 text-blue-200 border border-blue-500/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {m}M
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-400 block">Monthly Bonus Tier</span>
              <button
                type="button"
                onClick={() => setIncludeMonthlyPlan((prev) => !prev)}
                className={`w-full py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                  includeMonthlyPlan
                    ? 'bg-[#0ecb81]/15 border-[#0ecb81]/50 text-[#0ecb81]'
                    : 'bg-[#08142b] border-blue-900/60 text-slate-400 hover:text-white'
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  <CalendarClock className="w-3.5 h-3.5" />
                  <span>+$50/mo Monthly</span>
                </span>
                <span className="font-mono text-[10px] uppercase">
                  {includeMonthlyPlan ? 'ON' : 'OFF'}
                </span>
              </button>
            </div>
          </div>

          {appliedBanner && (
            <div className="p-2.5 rounded-xl bg-[#0ecb81]/15 border border-[#0ecb81]/40 text-xs text-[#0ecb81] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{appliedBanner}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleApplyOrder}
            className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 hover:from-blue-500 hover:to-red-500 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg"
          >
            <Zap className="w-4 h-4" />
            <span>
              {selectedSymbol === 'BTC'
                ? `Load $${formatUsd(Math.max(50, metrics.baseDeposit || 500))} into BTC Ticket`
                : `Open ${selectedSymbol} on Elon Coins Desk`}
            </span>
          </button>
        </div>

        {/* RIGHT RESULTS + TRAJECTORY CHART (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-3 rounded-xl bg-[#040a18] border border-blue-900/60">
              <div className="text-[10px] text-slate-400">Principal ({horizonMonths}M)</div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-white mt-0.5">
                ${formatUsd(metrics.totalPrincipal)}
              </div>
              <div className="text-[10px] font-mono text-blue-300 truncate">
                {formatUnits(metrics.baseCoinQty, activeAsset.symbol)} {activeAsset.symbol}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#040a18] border border-[#0ecb81]/40">
              <div className="text-[10px] text-slate-400">25% Coin Interest</div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0ecb81] mt-0.5">
                +${formatUsd(metrics.coinInterest25Usd)}
              </div>
              <div className="text-[10px] font-mono text-[#0ecb81] truncate">
                +{formatUnits(metrics.bonusCoinQty, activeAsset.symbol)} {activeAsset.symbol}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#040a18] border border-blue-900/60">
              <div className="text-[10px] text-slate-400">Monthly +$50 Return</div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-[#0ecb81] mt-0.5">
                +${formatUsd(metrics.monthlyBonusUsd)}
              </div>
              <div className="text-[10px] font-mono text-slate-400">
                {includeMonthlyPlan ? `$50 × ${horizonMonths} mo` : 'Spot/Vault Mode'}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-gradient-to-br from-blue-950/90 to-red-950/40 border border-blue-500/60">
              <div className="text-[10px] text-blue-200">Projected Total</div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-white mt-0.5">
                ${formatUsd(metrics.totalProjectedUsd)}
              </div>
              <div className="text-[10px] font-mono text-[#0ecb81] font-bold">
                +{metrics.effectiveRoiPct.toFixed(1)}% Total Return
              </div>
            </div>
          </div>

          {/* Trajectory AreaChart */}
          <div className="p-4 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-[#0ecb81]" />
                <span>{horizonMonths}-Month Return Trajectory ({activeAsset.symbol})</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Blue = Principal · Emerald = Projected Return
              </span>
            </div>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartSeries} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="yieldProjTotalFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ecb81" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0ecb81" stopOpacity={0.04} />
                    </linearGradient>
                    <linearGradient id="yieldProjBaseFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.03} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#1e3a8a" strokeOpacity={0.35} strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="monthLabel"
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={{ stroke: '#1e3a8a' }}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    tick={{ fontSize: 11, fill: '#94a3b8' }}
                    axisLine={false}
                    tickLine={false}
                    width={58}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${Math.round(v)}`
                    }
                  />
                  <Tooltip content={<ProjectionTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="totalProjectedUsd"
                    stroke="#0ecb81"
                    strokeWidth={2.2}
                    fill="url(#yieldProjTotalFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="principalUsd"
                    stroke="#60a5fa"
                    strokeWidth={1.8}
                    fill="url(#yieldProjBaseFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* All-Coin 25% + $50/mo Live Comparison Table */}
      <div className="p-4 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Coins className="w-4 h-4 text-blue-400" />
            <h3 className="text-xs sm:text-sm font-bold text-white">
              All-Coin Comparison for ${formatUsd(metrics.baseDeposit || 500)} Ticket (+25% Coin Interest)
            </h3>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#0ecb81]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Tap any coin row to simulate</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono tabular-nums">
            <thead>
              <tr className="text-[10px] text-slate-400 border-b border-blue-900/60">
                <th className="py-2 pr-3">Asset</th>
                <th className="py-2 pr-3 text-right">Live Price</th>
                <th className="py-2 pr-3 text-right">Base Qty</th>
                <th className="py-2 pr-3 text-right">+25% Bonus Qty</th>
                <th className="py-2 pr-3 text-right">1M +$50 Payout</th>
                <th className="py-2 text-right">24h</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-900/40">
              {allAssets.map((asset) => {
                const sampleUsd = metrics.baseDeposit || 500;
                const qty = asset.livePrice > 0 ? sampleUsd / asset.livePrice : 0;
                const bonusQty = qty * 0.25;
                const oneMonthPayout = roundUsd(sampleUsd + sampleUsd * 0.25 + (includeMonthlyPlan ? 50 : 0));
                const isSelected = asset.symbol === selectedSymbol;
                return (
                  <tr
                    key={asset.symbol}
                    onClick={() => setSelectedSymbol(asset.symbol)}
                    className={`cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-900/35' : 'hover:bg-[#08142b]'
                    }`}
                  >
                    <td className="py-2 pr-3 font-sans">
                      <div className="font-bold text-white">{asset.symbol}</div>
                      <div className="text-[10px] text-slate-400">{asset.name}</div>
                    </td>
                    <td className="py-2 pr-3 text-right text-slate-200">
                      ${asset.livePrice < 2 ? asset.livePrice.toFixed(4) : formatUsd(asset.livePrice)}
                    </td>
                    <td className="py-2 pr-3 text-right text-blue-300">
                      {formatUnits(qty, asset.symbol)}
                    </td>
                    <td className="py-2 pr-3 text-right text-[#0ecb81] font-bold">
                      +{formatUnits(bonusQty, asset.symbol)}
                    </td>
                    <td className="py-2 pr-3 text-right text-white font-bold">
                      ${formatUsd(oneMonthPayout)}
                    </td>
                    <td className="py-2 text-right text-[#0ecb81]">
                      <span className="inline-flex items-center gap-0.5">
                        <ArrowUpRight className="w-3 h-3" />+{asset.change24hPct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
