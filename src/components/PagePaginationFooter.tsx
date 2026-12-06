import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  RotateCcw,
  Award,
  Wind,
  Car,
  Camera,
  Sparkles,
  TrendingUp,
  Home,
  Gift,
} from 'lucide-react';
import { PageId } from '../types';
import { PAGES_CONFIG } from '../data/pagesData';

interface PagePaginationFooterProps {
  activePage: PageId;
  onSelectPage: (pageId: PageId) => void;
  onPrimaryAction: (pageId: PageId) => void;
  onBackToHome?: () => void;
}

export const PagePaginationFooter: React.FC<PagePaginationFooterProps> = ({
  activePage,
  onSelectPage,
  onPrimaryAction,
  onBackToHome,
}) => {
  const currentIndex = PAGES_CONFIG.findIndex((p) => p.id === activePage);
  const currentPage = PAGES_CONFIG[currentIndex] || PAGES_CONFIG[0];

  const prevPage = currentIndex > 0 ? PAGES_CONFIG[currentIndex - 1] : null;
  const nextPage = currentIndex < PAGES_CONFIG.length - 1 ? PAGES_CONFIG[currentIndex + 1] : null;

  const handleNext = () => {
    if (nextPage) {
      onSelectPage(nextPage.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onSelectPage(PAGES_CONFIG[0].id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    if (prevPage) {
      onSelectPage(prevPage.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getActionIcon = (id: PageId) => {
    switch (id) {
      case 'christmas-gifts':
        return <Gift className="w-4 h-4 text-amber-300" />;
      case 'executive':
        return <Award className="w-4 h-4 text-blue-300" />;
      case 'enterprises':
        return <Sparkles className="w-4 h-4 text-blue-300" />;
      case 'flying-roadster':
        return <Wind className="w-4 h-4 text-red-400" />;
      case 'showroom':
        return <Car className="w-4 h-4 text-blue-300" />;
      case 'shares':
        return <TrendingUp className="w-4 h-4 text-red-400" />;
      case 'gallery':
        return <Camera className="w-4 h-4 text-blue-300" />;
      default:
        return <Sparkles className="w-4 h-4 text-blue-300" />;
    }
  };

  return (
    <div className="w-full bg-[#050c1d] border-t border-b border-blue-900/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Easy Bottom Helpers: Return to Home & Scroll to Top */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {onBackToHome && (
            <button
              type="button"
              onClick={() => {
                onBackToHome();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-500/60 text-sm font-bold text-white flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4 text-blue-300" />
              <span>Return to Main Home Screen</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#08142b] hover:bg-blue-900/50 border border-blue-700/70 text-sm font-bold text-blue-100 hover:text-white flex items-center gap-2 cursor-pointer transition-colors ml-auto"
          >
            <ArrowUp className="w-4 h-4 text-blue-300" />
            <span>Back to Top of Page</span>
          </button>
        </div>

        {/* Main Command Bar */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#08142b]/95 border border-blue-500/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Previous Page Command */}
          <div className="w-full md:w-auto flex items-center justify-start">
            {prevPage ? (
              <button
                type="button"
                onClick={handlePrev}
                className="w-full md:w-auto min-h-[50px] px-5 py-3 rounded-xl border border-blue-700/80 hover:border-blue-400 bg-[#0b1b3a] hover:bg-[#10254f] text-slate-100 hover:text-white text-sm font-semibold transition-all flex items-center justify-center gap-2.5 cursor-pointer group whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-4 h-4 text-blue-300 group-hover:-translate-x-1 transition-transform" />
                <div className="text-left">
                  <div className="text-[11px] text-blue-200 uppercase tracking-wider font-mono">
                    Previous Section
                  </div>
                  <div className="font-bold text-white">{prevPage.shortLabel}</div>
                </div>
              </button>
            ) : (
              <div className="hidden md:block w-40 text-xs text-slate-300 font-mono">
                First Section
              </div>
            )}
          </div>

          {/* Center Page Selector & Dedicated Action Command */}
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto justify-center">
            <div className="flex flex-wrap items-center justify-center gap-1.5 p-1.5 rounded-xl bg-[#040a18] border border-blue-800/70">
              {PAGES_CONFIG.map((page, idx) => {
                const isActive = page.id === activePage;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(page.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-10 h-10 rounded-lg font-mono text-sm font-bold transition-all flex items-center justify-center cursor-pointer tabular-nums ${
                      isActive
                        ? 'bg-gradient-to-br from-blue-600 to-red-600 text-white shadow-md shadow-blue-600/25'
                        : 'text-slate-200 hover:text-white hover:bg-[#0d1d3d]'
                    }`}
                    title={`Go to Section ${page.numberStr}: ${page.name}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onPrimaryAction(activePage)}
              className="min-h-[48px] px-5 py-3 rounded-xl bg-blue-600/25 border border-blue-400/60 hover:bg-blue-600/40 text-white text-sm font-bold transition-all flex items-center gap-2 cursor-pointer shadow-sm whitespace-nowrap shrink-0"
            >
              {getActionIcon(activePage)}
              <span>{currentPage.primaryActionLabel}</span>
            </button>
          </div>

          {/* Next Page Command */}
          <div className="w-full md:w-auto flex items-center justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="w-full md:w-auto min-h-[50px] px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 via-blue-700 to-red-600 text-white font-bold text-sm transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-md shadow-blue-600/25 hover:brightness-110 active:scale-95 group border border-white/15 whitespace-nowrap shrink-0"
            >
              <div className="text-right">
                <div className="text-[11px] text-blue-100 uppercase tracking-wider font-mono">
                  {nextPage ? 'Next Section' : 'Back to First Section'}
                </div>
                <div className="font-bold text-white">
                  {nextPage ? nextPage.shortLabel : `01 · ${PAGES_CONFIG[0].shortLabel}`}
                </div>
              </div>
              {nextPage ? (
                <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
              ) : (
                <RotateCcw className="w-4 h-4 text-white group-hover:rotate-180 transition-transform" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
