import React from 'react';
import { ArrowUp, ExternalLink } from 'lucide-react';
import { PRIMARY_ELON_TELEGRAM_URL, PRIMARY_ELON_X_URL } from '../data/officialSocials';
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
    <footer className="relative z-10 bg-[#040a18] border-t border-blue-900/50 pt-8 pb-24 lg:pb-8 text-slate-200 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 border border-white/20 flex items-center justify-center text-white font-display font-black text-xs shrink-0">
            X
          </div>
          <div>
            <span className="font-display font-bold text-white text-sm">
              Elon Musk Executive Command
            </span>
            <span className="text-slate-400 ml-2 text-xs">
              &copy; {new Date().getFullYear()}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2.5 text-xs sm:text-sm font-medium">
          <a
            href={PRIMARY_ELON_X_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-blue-300 hover:text-white transition-colors whitespace-nowrap py-1"
          >
            <span>𝕏 @elonmusk</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <a
            href={PRIMARY_ELON_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sky-300 hover:text-white transition-colors whitespace-nowrap py-1"
          >
            <span>Telegram · Greet &amp; Meet (@officialelonmusknow)</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {onSelectFeature && (
            <button
              type="button"
              onClick={() => {
                onSelectFeature('socials');
                scrollToTop();
              }}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
            >
              Official Socials
            </button>
          )}

          <button
            type="button"
            onClick={onOpenRsvp}
            className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
          >
            VIP Passes
          </button>

          {onOpenCharity && (
            <button
              type="button"
              onClick={onOpenCharity}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
            >
              Charity NGO
            </button>
          )}

          {onOpenAuthModal && (
            <button
              type="button"
              onClick={() => onOpenAuthModal(isMemberSignedIn ? 'signin' : 'register')}
              className="hover:text-white transition-colors cursor-pointer whitespace-nowrap py-1"
            >
              {isMemberSignedIn ? 'Member Account' : 'Sign Up'}
            </button>
          )}

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#08142b] border border-blue-800/70 text-blue-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap font-semibold"
          >
            <ArrowUp className="w-3.5 h-3.5" />
            <span>Back to Top</span>
          </button>
        </div>
      </div>
    </footer>
  );
};
