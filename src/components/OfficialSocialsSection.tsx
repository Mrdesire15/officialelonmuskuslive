import React from 'react';
import { ExternalLink } from 'lucide-react';
import { OFFICIAL_ELON_SOCIALS, PRIMARY_ELON_X_URL } from '../data/officialSocials';

export const OfficialSocialsSection: React.FC = () => {
  const primarySocial =
    OFFICIAL_ELON_SOCIALS.find((s) => s.isPrimaryPersonal) || OFFICIAL_ELON_SOCIALS[0];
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
        <p className="text-sm text-slate-300 max-w-2xl">
          Direct official accounts for Elon Musk personal dispatches and his frontier engineering enterprises.
        </p>
      </div>

      {/* Primary Official Personal X Platform */}
      <a
        href={PRIMARY_ELON_X_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="block p-6 rounded-2xl bg-[#071226]/95 hover:bg-[#0b1b3a] border border-blue-500/60 hover:border-blue-400 transition-all group"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="text-xs font-mono text-red-300 font-semibold">
              Primary Official Elon Musk Account · {primarySocial.platform}
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white group-hover:text-blue-200 transition-colors">
              {primarySocial.entityName} ({primarySocial.handle})
            </h3>
            <p className="text-xs text-slate-300">
              {primarySocial.url}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600/25 border border-blue-400/50 text-white text-xs font-semibold whitespace-nowrap shrink-0">
            <span>Open Official 𝕏 Profile</span>
            <ExternalLink className="w-4 h-4 text-blue-300" />
          </div>
        </div>
      </a>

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
