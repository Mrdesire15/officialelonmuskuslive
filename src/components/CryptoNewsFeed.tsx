import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe2,
  Newspaper,
  RefreshCw,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { CryptoNewsResponse } from '../types';

type NewsTopic = 'all' | 'bitcoin' | 'elon' | 'altcoins';

const NEWS_TOPICS: Array<{ id: NewsTopic; label: string }> = [
  { id: 'all', label: 'All Crypto' },
  { id: 'bitcoin', label: 'Bitcoin & ETFs' },
  { id: 'elon', label: 'Elon & DOGE' },
  { id: 'altcoins', label: 'Altcoins & AI' },
];

export const CryptoNewsFeed: React.FC = () => {
  const [topic, setTopic] = useState<NewsTopic>('all');
  const [data, setData] = useState<CryptoNewsResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = useCallback(async (selectedTopic: NewsTopic) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/crypto-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: selectedTopic }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload?.error || `Failed to load crypto news (${res.status}).`);
      }

      setData(payload as CryptoNewsResponse);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to fetch grounded crypto headlines right now.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchNews(topic);
  }, [topic, fetchNews]);

  return (
    <div
      id="crypto-news-feed"
      className="rounded-2xl bg-[#08142b] border border-blue-900/60 p-4 sm:p-6 space-y-5 shadow-xl shadow-blue-950/30"
    >
      {/* Header + Topic Filters + Refresh */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-blue-900/60 pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center text-white shadow">
              <Newspaper className="w-4 h-4" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
              Live Crypto News Feed
            </h2>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-950/90 border border-blue-500/40 text-blue-300 text-[10px] font-mono font-bold">
              <Search className="w-3 h-3" />
              <span>Google Search Grounded</span>
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Real-time market headlines across Bitcoin, Dogecoin, Ethereum, Solana, and institutional ETFs with verified web sources.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1 bg-[#040a18] p-1 rounded-xl border border-blue-900/60">
            {NEWS_TOPICS.map((t) => {
              const active = topic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTopic(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => void fetchNews(topic)}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/70 text-xs font-semibold text-blue-200 disabled:opacity-50 cursor-pointer transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>{loading ? 'Searching...' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={`skeleton-${idx}`}
              className="p-4 rounded-xl bg-[#040a18] border border-blue-900/50 space-y-2.5 animate-pulse"
            >
              <div className="flex items-center justify-between">
                <div className="h-4 w-14 rounded bg-blue-900/50" />
                <div className="h-4 w-16 rounded bg-blue-900/40" />
              </div>
              <div className="h-4 w-full rounded bg-blue-900/50" />
              <div className="h-4 w-4/5 rounded bg-blue-900/40" />
              <div className="h-10 w-full rounded bg-blue-950/60" />
            </div>
          ))}
        </div>
      )}

      {/* Error State (Explicitly surfaced, never hidden) */}
      {!loading && error && (
        <div className="p-4 rounded-xl bg-[#f6465d]/10 border border-[#f6465d]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-xs text-red-200">
            <AlertTriangle className="w-4 h-4 text-[#f6465d] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-bold text-white">Live Crypto Search Unavailable</div>
              <p className="text-red-200/90">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void fetchNews(topic)}
            className="px-3.5 py-2 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-700/70 text-xs font-semibold text-white shrink-0 cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Headlines Grid */}
      {!loading && !error && data && (
        <div className="space-y-4">
          {data.items.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              No headlines returned for this filter. Tap Refresh to query Google Search again.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {data.items.map((item, idx) => {
                const sentimentStyle =
                  item.sentiment === 'Bullish'
                    ? 'bg-[#0ecb81]/15 text-[#0ecb81] border-[#0ecb81]/40'
                    : item.sentiment === 'Alert'
                    ? 'bg-[#f6465d]/15 text-[#f6465d] border-[#f6465d]/40'
                    : 'bg-blue-500/15 text-blue-300 border-blue-500/40';

                return (
                  <article
                    key={`${item.headline}-${idx}`}
                    className="p-4 rounded-xl bg-[#040a18] border border-blue-900/60 hover:border-blue-500/60 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                        <span className="px-2 py-0.5 rounded bg-blue-950 border border-blue-800/70 text-blue-300 font-bold">
                          {item.coinTag}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-bold ${sentimentStyle}`}
                        >
                          <TrendingUp className="w-2.5 h-2.5" />
                          {item.sentiment}
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-white leading-snug">
                        {item.headline}
                      </h3>

                      <p className="text-xs text-slate-400 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-blue-900/50 flex items-center justify-between gap-2 text-[11px] font-mono">
                      <span className="text-slate-400 truncate">
                        {item.sourceTitle} · {item.publishedHint}
                      </span>
                      {item.url && (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-blue-300 hover:text-white shrink-0"
                        >
                          <span>Source</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Grounded Search Sources & Queries Strip */}
          {(data.sources.length > 0 || (data.searchQueries && data.searchQueries.length > 0)) && (
            <div className="p-3.5 rounded-xl bg-[#040a18] border border-blue-900/60 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-[11px] font-mono font-bold text-blue-300">
                  <Globe2 className="w-3.5 h-3.5" />
                  <span>Verified Google Search Grounding Sources</span>
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Updated {new Date(data.fetchedAt).toLocaleTimeString()}
                </span>
              </div>

              {data.sources.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {data.sources.map((src, idx) => (
                    <a
                      key={`${src.uri}-${idx}`}
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0b1b3a] hover:bg-blue-900/50 border border-blue-800/60 text-[11px] text-slate-200 hover:text-white transition-colors max-w-[240px]"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="w-2.5 h-2.5 shrink-0 text-blue-300" />
                    </a>
                  ))}
                </div>
              )}

              {data.searchQueries && data.searchQueries.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[10px] font-mono text-slate-400">
                  <Sparkles className="w-3 h-3 text-blue-400 shrink-0" />
                  <span>Search Queries:</span>
                  {data.searchQueries.slice(0, 4).map((q, i) => (
                    <span
                      key={`${q}-${i}`}
                      className="px-2 py-0.5 rounded bg-blue-950/70 border border-blue-900/60 text-slate-300"
                    >
                      {q}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
