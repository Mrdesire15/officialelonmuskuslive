import React, { useMemo } from 'react';
import { Flame, Gauge, Snowflake, TrendingDown, TrendingUp } from 'lucide-react';
import { safeFiniteNumber } from '../utils/safeStorage';

export interface SentimentTrendPoint {
  close: number;
  open: number;
  ma7: number;
  ma25: number;
  isUp: boolean;
}

interface MarketSentimentMeterProps {
  currentPrice: number;
  changePct24h: number;
  timeframe: string;
  trendPoints: SentimentTrendPoint[];
}

interface SentimentSnapshot {
  score: number;
  label: 'Extreme Fear' | 'Fear' | 'Neutral' | 'Greed' | 'Extreme Greed';
  colorClass: string;
  badgeBgClass: string;
  accentHex: string;
  momentum24hScore: number;
  maSignalLabel: string;
  maSpreadPct: number;
  bullishCandleRatioPct: number;
  summaryText: string;
}

export const MarketSentimentMeter: React.FC<MarketSentimentMeterProps> = ({
  currentPrice,
  changePct24h,
  timeframe,
  trendPoints,
}) => {
  const sentiment = useMemo<SentimentSnapshot>(() => {
    const safePrice = Math.max(1, safeFiniteNumber(currentPrice, 96420));
    const safeChange24h = safeFiniteNumber(changePct24h, 0);

    // Factor 1: 24h directional price change (centered at 50, +/- 8% saturates swing)
    const momentum24hScore = Math.min(100, Math.max(0, Math.round(50 + safeChange24h * 5.2)));

    // Factor 2: MA(7) vs MA(25) crossover & spot distance
    const latest = trendPoints[trendPoints.length - 1];
    const ma7 = latest ? safeFiniteNumber(latest.ma7, safePrice) : safePrice;
    const ma25 = latest ? safeFiniteNumber(latest.ma25, safePrice) : safePrice;
    const maSpreadPct = ma25 > 0 ? ((ma7 - ma25) / ma25) * 100 : 0;
    const priceVsMa7Pct = ma7 > 0 ? ((safePrice - ma7) / ma7) * 100 : 0;
    const maCompositeScore = Math.min(
      100,
      Math.max(0, 50 + maSpreadPct * 9.5 + priceVsMa7Pct * 7.5)
    );

    // Factor 3: Up-candle dominance & multi-bar drift in active timeframe
    const validPoints = trendPoints.length > 0 ? trendPoints : [];
    const upCount = validPoints.filter((p) => p.isUp).length;
    const bullishCandleRatioPct =
      validPoints.length > 0 ? Math.round((upCount / validPoints.length) * 100) : 50;

    const firstPrice = validPoints.length > 0 ? safeFiniteNumber(validPoints[0].open, safePrice) : safePrice;
    const tfChangePct = firstPrice > 0 ? ((safePrice - firstPrice) / firstPrice) * 100 : 0;
    const tfMomentumScore = Math.min(100, Math.max(0, 50 + tfChangePct * 2.2));

    // Weighted aggregate index [4 .. 96]
    const rawScore =
      momentum24hScore * 0.42 +
      maCompositeScore * 0.33 +
      bullishCandleRatioPct * 0.15 +
      tfMomentumScore * 0.1;

    const score = Math.min(96, Math.max(4, Math.round(safeFiniteNumber(rawScore, 50))));

    let label: SentimentSnapshot['label'] = 'Neutral';
    let colorClass = 'text-[#fcd535]';
    let badgeBgClass = 'bg-[#fcd535]/15 text-[#fcd535] border-[#fcd535]/40';
    let accentHex = '#fcd535';
    let summaryText =
      'Balanced positioning between dip buyers and profit takers around spot support.';

    if (score < 25) {
      label = 'Extreme Fear';
      colorClass = 'text-[#f6465d]';
      badgeBgClass = 'bg-[#f6465d]/15 text-[#f6465d] border-[#f6465d]/45';
      accentHex = '#f6465d';
      summaryText =
        'Sharp downside pressure detected; high panic levels often precede contrarian accumulation.';
    } else if (score < 45) {
      label = 'Fear';
      colorClass = 'text-orange-400';
      badgeBgClass = 'bg-orange-500/15 text-orange-300 border-orange-500/45';
      accentHex = '#fb923c';
      summaryText =
        'Cautious order flow with traders hedging below short-term moving averages.';
    } else if (score <= 55) {
      label = 'Neutral';
      colorClass = 'text-[#fcd535]';
      badgeBgClass = 'bg-[#fcd535]/15 text-[#fcd535] border-[#fcd535]/45';
      accentHex = '#fcd535';
      summaryText =
        'Balanced positioning between dip buyers and profit takers around spot support.';
    } else if (score < 75) {
      label = 'Greed';
      colorClass = 'text-lime-400';
      badgeBgClass = 'bg-lime-500/15 text-lime-300 border-lime-500/45';
      accentHex = '#a3e635';
      summaryText =
        'Constructive bullish momentum as spot trades above MA(7) and MA(25) trendlines.';
    } else {
      label = 'Extreme Greed';
      colorClass = 'text-[#0ecb81]';
      badgeBgClass = 'bg-[#0ecb81]/15 text-[#0ecb81] border-[#0ecb81]/45';
      accentHex = '#0ecb81';
      summaryText =
        'Strong risk-on expansion; consider disciplined limit entries or target price alerts.';
    }

    const maSignalLabel =
      maSpreadPct > 0.25 ? 'Bullish Cross' : maSpreadPct < -0.25 ? 'Bearish Cross' : 'Flat Range';

    return {
      score,
      label,
      colorClass,
      badgeBgClass,
      accentHex,
      momentum24hScore,
      maSignalLabel,
      maSpreadPct,
      bullishCandleRatioPct,
      summaryText,
    };
  }, [currentPrice, changePct24h, trendPoints]);

  // SVG semicircular needle rotation: score 0 => -90deg (left), 50 => 0deg (up), 100 => +90deg (right)
  const needleAngleDeg = -90 + (sentiment.score / 100) * 180;

  return (
    <div className="rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-5 flex flex-col justify-between gap-4 shadow-xl">
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Gauge className="w-4 h-4 text-blue-400" />
            <span>Market Sentiment</span>
          </h2>
          <p className="text-[11px] text-slate-400">
            Fear vs Greed Index · {timeframe} Trend Feed
          </p>
        </div>

        <span
          className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold inline-flex items-center gap-1 shrink-0 ${sentiment.badgeBgClass}`}
        >
          {sentiment.score >= 56 ? (
            <Flame className="w-3.5 h-3.5" />
          ) : sentiment.score < 45 ? (
            <Snowflake className="w-3.5 h-3.5" />
          ) : null}
          <span>{sentiment.label}</span>
        </span>
      </div>

      {/* Semi-Circular Fear & Greed Arc Gauge */}
      <div className="flex flex-col items-center justify-center py-1">
        <div className="relative w-full max-w-[230px]">
          <svg
            viewBox="0 0 220 126"
            className="w-full h-auto overflow-visible"
            role="img"
            aria-label={`Elon Musk Cryptocurrency Market Sentiment Meter: ${sentiment.score} out of 100 (${sentiment.label})`}
          >
            {/* Track Background Arc */}
            <path
              d="M 22 108 A 88 88 0 0 1 198 108"
              fill="none"
              stroke="#0f2347"
              strokeWidth="16"
              strokeLinecap="round"
            />

            {/* 5 Distinct Sentiment Arc Zones */}
            {/* Extreme Fear (0 - 20%) */}
            <path
              d="M 22 108 A 88 88 0 0 1 38.8 56.3"
              fill="none"
              stroke="#f6465d"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Fear (22 - 42%) */}
            <path
              d="M 42.5 51.8 A 88 88 0 0 1 82.8 24.3"
              fill="none"
              stroke="#fb923c"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Neutral (44 - 56%) */}
            <path
              d="M 88.2 22.7 A 88 88 0 0 1 131.8 22.7"
              fill="none"
              stroke="#fcd535"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Greed (58 - 78%) */}
            <path
              d="M 137.2 24.3 A 88 88 0 0 1 177.5 51.8"
              fill="none"
              stroke="#a3e635"
              strokeWidth="12"
              strokeLinecap="round"
            />
            {/* Extreme Greed (80 - 100%) */}
            <path
              d="M 181.2 56.3 A 88 88 0 0 1 198 108"
              fill="none"
              stroke="#0ecb81"
              strokeWidth="12"
              strokeLinecap="round"
            />

            {/* Rotating Gauge Needle */}
            <g transform={`rotate(${needleAngleDeg} 110 108)`}>
              <line
                x1="110"
                y1="108"
                x2="110"
                y2="34"
                stroke="#ffffff"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="110" cy="34" r="3.5" fill={sentiment.accentHex} />
            </g>

            {/* Center Pivot */}
            <circle cx="110" cy="108" r="8" fill="#08142b" stroke="#ffffff" strokeWidth="2.5" />
            <circle cx="110" cy="108" r="3" fill={sentiment.accentHex} />

            {/* Endpoints Labels */}
            <text
              x="16"
              y="123"
              fill="#f6465d"
              fontSize="10"
              fontWeight="700"
              fontFamily="monospace"
            >
              0 FEAR
            </text>
            <text
              x="150"
              y="123"
              fill="#0ecb81"
              fontSize="10"
              fontWeight="700"
              fontFamily="monospace"
            >
              GREED 100
            </text>
          </svg>
        </div>

        {/* Score Readout */}
        <div className="text-center -mt-1">
          <div
            className={`text-3xl font-bold font-mono tabular-nums leading-none ${sentiment.colorClass}`}
          >
            {sentiment.score}
            <span className="text-xs text-slate-400 font-normal ml-0.5">/100</span>
          </div>
          <p className="text-[11px] text-slate-400 mt-1.5 leading-snug max-w-[260px]">
            {sentiment.summaryText}
          </p>
        </div>
      </div>

      {/* Live Trend Drivers Breakdown */}
      <div className="grid grid-cols-3 gap-2 pt-2 border-t border-blue-900/50 text-[11px] font-mono tabular-nums">
        <div className="p-2 rounded-xl bg-[#040a18] border border-blue-900/60">
          <div className="text-[10px] text-slate-400">24h Bias</div>
          <div
            className={`font-bold flex items-center gap-0.5 mt-0.5 ${
              changePct24h >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
            }`}
          >
            {changePct24h >= 0 ? (
              <TrendingUp className="w-3 h-3 shrink-0" />
            ) : (
              <TrendingDown className="w-3 h-3 shrink-0" />
            )}
            <span>
              {changePct24h >= 0 ? '+' : ''}
              {changePct24h.toFixed(2)}%
            </span>
          </div>
        </div>

        <div className="p-2 rounded-xl bg-[#040a18] border border-blue-900/60">
          <div className="text-[10px] text-slate-400">MA(7/25)</div>
          <div
            className={`font-bold mt-0.5 truncate ${
              sentiment.maSpreadPct >= 0 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
            }`}
          >
            {sentiment.maSignalLabel}
          </div>
        </div>

        <div className="p-2 rounded-xl bg-[#040a18] border border-blue-900/60">
          <div className="text-[10px] text-slate-400">{timeframe} Bulls</div>
          <div
            className={`font-bold mt-0.5 ${
              sentiment.bullishCandleRatioPct >= 50 ? 'text-[#0ecb81]' : 'text-[#f6465d]'
            }`}
          >
            {sentiment.bullishCandleRatioPct}% Up
          </div>
        </div>
      </div>
    </div>
  );
};
