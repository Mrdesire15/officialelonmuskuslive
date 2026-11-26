import React from 'react';
import { ArrowUp, ExternalLink } from 'lucide-react';
import { PRIMARY_ELON_X_URL } from '../data/officialSocials';
import type { FeatureKey } from './FeatureHub';

interface FooterProps {
  onOpenRsvp: () => void;
  onSelectFeature?: (feature: FeatureKey) => void;
  onOpenCharity?: () => void;
  onOpenAuthModal?: (initialTab?: 'register' | 'signin') => void;
  isMemberSignedIn?: boolean;
}

export const Footer: React.FC<FooterProps> = ({
  onOpenRsvp,
  onSelectFeature,
  onOpenCharity,
  onOpenAuthModal,
  isMemberSignedIn = false,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="relative z-10 bg-[#040a18] border-t border-blue-900/50 pt-8 pb-20 md:pb-8 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 border border-white/20 flex items-center justify-center text-white font-display font-black text-xs shrink-0">
            X
          </div>
          <div>
            <span className="font-display font-bold text-white text-xs sm:text-sm">
              Elon Musk Executive Command
            </span>
            <span className="text-slate-500 ml-2 text-[11px]">
              &copy; {new Date().getFullYear()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs">
          <a
            href={PRIMARY_ELON_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-blue-300 hover:text-white transition-colors whitespace-nowrap"
          >
            <span>𝕏 @elonmusk</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          {onSelectFeature && (
            <button
              type="button"
              onClick={() => {
                onSelectFeature('socials');
                scrollToTop();
              }}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Official Socials
            </button>
          )}

          <button
            type="button"
            onClick={onOpenRsvp}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            VIP Passes
          </button>

          {onOpenCharity && (
            <button
              type="button"
              onClick={onOpenCharity}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              Charity NGO
            </button>
          )}

          {onOpenAuthModal && (
            <button
              type="button"
              onClick={() => onOpenAuthModal(isMemberSignedIn ? 'signin' : 'register')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              {isMemberSignedIn ? 'Member Account' : 'Sign Up'}
            </button>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
