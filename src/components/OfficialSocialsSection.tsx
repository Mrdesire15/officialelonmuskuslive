import React from 'react';
import { ExternalLink, Send } from 'lucide-react';
import {
  OFFICIAL_ELON_SOCIALS,
  PRIMARY_ELON_TELEGRAM_URL,
  PRIMARY_ELON_X_URL,
} from '../data/officialSocials';

export const OfficialSocialsSection: React.FC = () => {
  const primarySocials = OFFICIAL_ELON_SOCIALS.filter((s) => s.isPrimaryPersonal);
  const otherSocials = OFFICIAL_ELON_SOCIALS.filter((s) => !s.isPrimaryPersonal);

  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-2 border-b border-blue-900/60 pb-5">
        <div className="text-xs font-mono text-blue-300">
          Verified Digital Channels
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
          Official Elon Musk Social Media Platforms
        </h2>
        <p className="text-sm text-slate-200 max-w-2xl">
          Direct official personal channels on 𝕏 (@elonmusk) and Telegram (@officialelonmusknow) for
          Greet &amp; Meet coordination. Wallet requests and all platform actions are handled inside this site via the Management Table.
        </p>
      </div>

      {/* Primary Official Personal X & Telegram Channels (Displayed First) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {primarySocials.map((social) => {
          const isTelegram = social.platform === 'Telegram';
          const href = isTelegram ? PRIMARY_ELON_TELEGRAM_URL : PRIMARY_ELON_X_URL;
          return (
            <a
              key={social.id}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-6 rounded-2xl bg-[#071226]/95 hover:bg-[#0b1b3a] border border-blue-500/60 hover:border-blue-400 transition-all group shadow-lg"
            >
              <div className="flex flex-col justify-between h-full gap-4">
                <div className="space-y-1.5">
                  <div className="text-xs font-mono text-red-300 font-semibold flex items-center gap-1.5">
                    {isTelegram ? (
                      <Send className="w-3.5 h-3.5 text-sky-300" />
                    ) : (
                      <span className="text-white font-bold">𝕏</span>
                    )}
                    <span>
                      {isTelegram
                        ? 'Greet & Meet Only · Telegram'
                        : `Primary Official Channel · ${social.platform}`}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white group-hover:text-blue-200 transition-colors">
                    {social.handle}
                  </h3>
                  <div className="text-sm text-slate-200 font-medium">{social.entityName}</div>
                  <p className="text-xs text-slate-300 break-all">{social.url}</p>
                </div>

                <div className="inline-flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-blue-600/25 border border-blue-400/50 text-white text-xs sm:text-sm font-semibold">
                  <span>
                    {isTelegram
                      ? 'Open Telegram for Greet & Meet'
                      : 'Open Official 𝕏 Profile'}
                  </span>
                  <ExternalLink className="w-4 h-4 text-blue-300 shrink-0" />
                </div>
              </div>
            </a>
          );
        })}
      </div>

      {/* Official Venture Accounts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {otherSocials.map((social) => (
          <a
            key={social.id}
            href={social.url}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-2xl bg-[#071226]/90 hover:bg-[#0b1b3a] border border-blue-900/60 hover:border-blue-500/60 transition-all flex items-start justify-between gap-3 group"
          >
            <div className="space-y-1 min-w-0">
              <div className="text-[11px] font-mono text-blue-300">
                {social.platform} · {social.handle}
              </div>
              <div className="font-display text-sm font-bold text-white group-hover:text-blue-200 truncate">
                {social.entityName}
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {social.role}
              </p>
            </div>
            <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-blue-300 shrink-0 mt-0.5" />
          </a>
        ))}
      </div>
    </section>
  );
};
