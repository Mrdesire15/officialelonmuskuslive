import React, { useState } from 'react';
import {
  Sparkles,
  Rocket,
  Wind,
  Car,
  TrendingUp,
  Camera,
  Award,
  HeartHandshake,
  Mail,
  ShoppingBag,
  Percent,
  Share2,
  BellRing,
  Wallet,
  ArrowRight,
  ExternalLink,
  Lock,
  ArrowUpRight,
  Gift,
  Send,
} from 'lucide-react';
import { GalleryImageData, ProfileData } from '../types';
import { handleImageFallback, normalizePhotoSrc } from '../utils/photoHelper';
import { PRIMARY_ELON_TELEGRAM_URL, PRIMARY_ELON_X_URL } from '../data/officialSocials';
import { REAL_CAR_ASSET_PRESETS } from '../data/teslaVehicles';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { formatUsd } from '../utils/safeStorage';
import christmasVaultImg from '../assets/images/christmas_gift_showcase_1796588701331.jpg';

export type FeatureKey =
  | 'hub'
  | 'christmas-gifts'
  | 'executive'
  | 'enterprises'
  | 'flying-roadster'
  | 'showroom'
  | 'shares'
  | 'gallery'
  | 'socials';

type HubCategoryFilter = 'all' | 'markets' | 'tesla' | 'portals';

interface FeatureHubProps {
  profile: ProfileData;
  gallery: GalleryImageData[];
  currentUser: MemberAccountSnapshot | null;
  galleryCount: number;
  ordersCount: number;
  unreadInboxCount: number;
  commissionPercent: number;
  memberWalletBalance: number;
  simulatedSharePrice: number;
  christmasGiftsCount?: number;
  onSelectSection: (section: Exclude<FeatureKey, 'hub'>) => void;
  onOpenLightbox: (index: number) => void;
  onOpenVip: () => void;
  onOpenCharity: () => void;
  onOpenInbox: () => void;
  onOpenOrders: () => void;
  onOpenReferral: () => void;
  onOpenNotifications: () => void;
  onOpenAuth: (tab?: 'register' | 'signin') => void;
}

interface HubTile {
  id: string;
  label: string;
  group: Exclude<HubCategoryFilter, 'all'>;
  category: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresMember?: boolean;
  metaText?: string;
  onTap: () => void;
}

export const FeatureHub: React.FC<FeatureHubProps> = ({
  profile,
  gallery,
  currentUser,
  galleryCount,
  ordersCount,
  unreadInboxCount,
  commissionPercent,
  memberWalletBalance,
  simulatedSharePrice,
  christmasGiftsCount = 0,
  onSelectSection,
  onOpenLightbox,
  onOpenVip,
  onOpenCharity,
  onOpenInbox,
  onOpenOrders,
  onOpenReferral,
  onOpenNotifications,
  onOpenAuth,
}) => {
  const [activeFilter, setActiveFilter] = useState<HubCategoryFilter>('all');

  const share24hChangePct = ((simulatedSharePrice - 254.2) / 254.2) * 100;
  const flagshipCarImg = REAL_CAR_ASSET_PRESETS[0]?.src || '';
  const reliefShowcaseImg = '/assets/aistudio/HEAL_35f9291a.jpg';
  const featuredGallery = gallery.slice(0, 4);

  const tiles: HubTile[] = [
    {
      id: 'christmas-gifts',
      label: 'Christmas Mystery Gift Wheel',
      group: 'portals',
      category: 'Holiday Spin & Win',
      description:
        'Sealed holiday mystery prizes revealed only when you win on the wheel. Top up Spin Coins via Site Management Wallet Request or Gift Card.',
      icon: Gift,
      metaText: christmasGiftsCount > 0 ? `${christmasGiftsCount} Won` : 'Mystery Wheel',
      onTap: () => onSelectSection('christmas-gifts'),
    },
    {
      id: 'shares',
      label: 'TSLA Direct Shares Desk',
      group: 'markets',
      category: 'NASDAQ: TSLA',
      description: 'Live share price simulator, DRS certificates, dividend planner & alerts.',
      icon: TrendingUp,
      requiresMember: true,
      metaText: `$${formatUsd(simulatedSharePrice)}`,
      onTap: () => onSelectSection('shares'),
    },
    {
      id: 'showroom',
      label: 'Tesla Fleet & Merch Store',
      group: 'tesla',
      category: 'Showroom',
      description: 'Order Cybertruck, Model S/X/3/Y, official gear & live production stages.',
      icon: Car,
      requiresMember: true,
      metaText: 'Direct Order',
      onTap: () => onSelectSection('showroom'),
    },
    {
      id: 'flying-roadster',
      label: 'Tesla Flying Roadster',
      group: 'tesla',
      category: 'Flight Lab',
      description: 'Cold-gas thruster flight specs and priority $10,000+ reservations.',
      icon: Wind,
      requiresMember: true,
      metaText: 'Pre-Order',
      onTap: () => onSelectSection('flying-roadster'),
    },
    {
      id: 'enterprises',
      label: 'Frontier Enterprises Grid',
      group: 'tesla',
      category: '6 Ventures',
      description: 'SpaceX, Tesla, xAI, Neuralink, Starlink, and The Boring Company.',
      icon: Rocket,
      requiresMember: true,
      metaText: '06 Ventures',
      onTap: () => onSelectSection('enterprises'),
    },
    {
      id: 'executive',
      label: 'Executive Dossier & Quotes',
      group: 'tesla',
      category: 'Profile',
      description: 'Visionary brief, leadership principles, and official Fan Card tiers.',
      icon: Sparkles,
      metaText: 'Open',
      onTap: () => onSelectSection('executive'),
    },
    {
      id: 'vip',
      label: 'VIP Passes & Fan Card',
      group: 'portals',
      category: 'Access',
      description: 'Christmas Limited Fan Card ($1,000 offer) and Platinum/Gold passes.',
      icon: Award,
      requiresMember: true,
      metaText: '$1k – $10k',
      onTap: onOpenVip,
    },
    {
      id: 'orders',
      label: 'Orders & Live Tracking',
      group: 'portals',
      category: 'Logistics',
      description: 'Monitor vehicle VINs, merchandise dispatches, and payment verification.',
      icon: ShoppingBag,
      requiresMember: true,
      metaText: ordersCount > 0 ? `${ordersCount} Active` : 'Order Tracker',
      onTap: onOpenOrders,
    },
    {
      id: 'inbox',
      label: 'In-App Messaging Inbox',
      group: 'portals',
      category: 'Concierge',
      description: 'Direct desk communication with automatic location attached on requests.',
      icon: Mail,
      requiresMember: true,
      metaText: unreadInboxCount > 0 ? `${unreadInboxCount} Unread` : 'Direct Desk',
      onTap: onOpenInbox,
    },
    {
      id: 'referral',
      label: 'Referral Dashboard',
      group: 'markets',
      category: 'Rewards',
      description: `Share your referral link and track ${commissionPercent}% commission conversions.`,
      icon: Percent,
      requiresMember: true,
      metaText: `${commissionPercent}% Commission`,
      onTap: onOpenReferral,
    },
    {
      id: 'charity',
      label: 'Charity NGO & Global Relief',
      group: 'portals',
      category: 'Humanitarian',
      description: 'Support crisis relief regions globally or submit an aid request.',
      icon: HeartHandshake,
      requiresMember: true,
      metaText: 'Global Aid',
      onTap: onOpenCharity,
    },
    {
      id: 'gallery',
      label: 'Official Photo Archive',
      group: 'tesla',
      category: 'Archive',
      description: `Inspect ${galleryCount} high-resolution archival captures and captions.`,
      icon: Camera,
      requiresMember: true,
      metaText: `${galleryCount} Photos`,
      onTap: () => onSelectSection('gallery'),
    },
    {
      id: 'socials',
      label: 'Official Social Platforms',
      group: 'portals',
      category: '𝕏 & Telegram',
      description:
        'Official Elon Musk X (@elonmusk) and Telegram (@officialelonmusknow) for Greet & Meet coordination.',
      icon: Share2,
      metaText: '@elonmusk · @officialelonmusknow',
      onTap: () => onSelectSection('socials'),
    },
  ];

  const visibleTiles =
    activeFilter === 'all' ? tiles : tiles.filter((t) => t.group === activeFilter);

  return (
    <section className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8">
      {/* EXECUTIVE IDENTITY BANNER (DEEP NAVY / ELECTRIC BLUE / CRIMSON RED) */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#091836] via-[#071226] to-[#1a0d26] border border-blue-500/60 p-6 sm:p-8 lg:p-10 shadow-2xl shadow-blue-950/60 us-border-glow">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-72 h-72 rounded-full bg-blue-600/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-red-600/15 blur-3xl"
        />

        <div className="relative flex flex-col md:flex-row items-center md:items-stretch gap-7 lg:gap-10">
          {/* Enlarged & Pronounced Editorial Portrait */}
          <div className="relative shrink-0 mx-auto md:mx-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-br from-blue-500/35 via-cyan-400/20 to-red-500/35 blur-xl"
            />
            <div className="relative p-1 rounded-3xl bg-gradient-to-br from-blue-400 via-blue-600 to-red-500 shadow-2xl shadow-blue-950/80">
              <div className="relative w-44 h-56 sm:w-56 sm:h-68 lg:w-64 lg:h-76 rounded-[20px] overflow-hidden bg-[#040a18] ring-1 ring-white/15">
                <img
                  src={normalizePhotoSrc(profile.portrait)}
                  alt={profile.name}
                  loading="eager"
                  decoding="async"
                  onError={(e) => handleImageFallback(e)}
                  className="w-full h-full object-cover object-[center_14%] contrast-[1.04] saturate-[1.05]"
                />
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#040a18] via-[#040a18]/60 to-transparent" />
                <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-[10px] font-mono tracking-wider">
                  <span className="text-white font-bold uppercase">{profile.name}</span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-600/80 text-white font-bold">
                    OFFICIAL
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Enlarged Identity Content & Controls */}
          <div className="flex-1 min-w-0 flex flex-col justify-between gap-5 text-center md:text-left py-1">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-blue-950/90 border border-blue-500/50 text-[11px] font-mono font-bold text-blue-300 uppercase tracking-wider">
                  Executive Command
                </span>
                <span className="text-xs font-mono text-slate-300">
                  Technoking · Chief Engineer · Multi-Planetary Command
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-[1.05]">
                {profile.name}
              </h1>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl mx-auto md:mx-0">
                &ldquo;{profile.quote}&rdquo;
              </p>

              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5 pt-1 text-xs font-mono tabular-nums">
                <span className="px-3 py-1.5 rounded-xl bg-[#040a18]/90 border border-blue-800/70 text-white font-bold">
                  {profile.netWorth}
                </span>
                <span className="px-3 py-1.5 rounded-xl bg-[#040a18]/90 border border-blue-800/70 text-blue-200 font-semibold">
                  06 Enterprises
                </span>
                <a
                  href={PRIMARY_ELON_X_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#040a18]/90 hover:bg-blue-950 border border-blue-500/60 text-blue-200 hover:text-white font-semibold transition-colors"
                >
                  <span>𝕏 @elonmusk</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <a
                  href={PRIMARY_ELON_TELEGRAM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#040a18]/90 hover:bg-blue-950 border border-sky-500/60 text-sky-200 hover:text-white font-semibold transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-sky-300" />
                  <span>Telegram · Greet &amp; Meet (@officialelonmusknow)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Primary Controls */}
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              <button
                type="button"
                onClick={() => onSelectSection('christmas-gifts')}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 via-red-700 to-blue-700 hover:brightness-110 text-white font-bold text-xs sm:text-sm transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap shadow-lg shadow-red-950/60 border border-amber-300/40"
              >
                <Gift className="w-4 h-4 text-amber-300" />
                <span>Christmas Gift Spin &amp; Win</span>
              </button>

              <button
                type="button"
                onClick={onOpenVip}
                className="px-5 py-3 rounded-xl bg-[#040a18] hover:bg-blue-950/80 border border-blue-500/60 text-blue-200 hover:text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap shadow-md"
              >
                Reserve VIP / Fan Card
              </button>

              <button
                type="button"
                onClick={() => onSelectSection('shares')}
                className="px-5 py-3 rounded-xl bg-[#040a18] hover:bg-blue-950/80 border border-blue-500/60 text-blue-200 hover:text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shadow-md"
              >
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>TSLA Direct Shares</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAuth(currentUser ? 'signin' : 'register')}
                className="px-5 py-3 rounded-xl bg-[#040a18] hover:bg-blue-950/80 border border-blue-800/70 text-blue-100 hover:text-white font-bold text-xs sm:text-sm transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap tabular-nums"
              >
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span>
                  {currentUser
                    ? memberWalletBalance > 0
                      ? `$${formatUsd(memberWalletBalance, false)}`
                      : 'Account'
                    : 'Sign Up'}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenNotifications}
                className="p-3 rounded-xl bg-[#040a18] hover:bg-blue-950/80 border border-blue-800/70 text-slate-300 hover:text-white transition-colors cursor-pointer"
                title="Notifications & Alert Sound Settings"
                aria-label="Notifications and Alert Sound Settings"
              >
                <BellRing className="w-4 h-4 text-blue-300" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* EASY QUICK-START GUIDE FOR EFFORTLESS NAVIGATION */}
      <div className="rounded-2xl bg-[#071226]/95 border border-blue-700/70 p-4 sm:p-6 space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              Where Would You Like to Go?
            </h2>
            <p className="text-sm text-slate-200">
              Tap one of the four large buttons below to jump straight to what you need.
            </p>
          </div>
          <span className="self-start sm:self-center px-3 py-1 rounded-full bg-blue-600/25 border border-blue-400/50 text-xs font-bold text-blue-100">
            Quick Start Guide
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => onSelectSection('christmas-gifts')}
            className="min-h-[76px] p-4 rounded-2xl bg-[#0b1b3a] hover:bg-red-950/50 border border-red-500/60 hover:border-amber-300 text-left flex items-center gap-3.5 cursor-pointer transition-all shadow-md"
          >
            <div className="w-11 h-11 rounded-xl bg-red-600/20 border border-amber-400/50 flex items-center justify-center shrink-0">
              <Gift className="w-6 h-6 text-amber-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-snug">
                1. Christmas Gift Wheel
              </div>
              <div className="text-xs text-slate-200 mt-0.5">
                Spin to reveal hidden prizes
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenVip}
            className="min-h-[76px] p-4 rounded-2xl bg-[#0b1b3a] hover:bg-blue-900/55 border border-blue-600/70 hover:border-blue-400 text-left flex items-center gap-3.5 cursor-pointer transition-all shadow-md"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-600/25 border border-blue-400/50 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6 text-blue-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-snug">
                2. VIP &amp; Fan Card
              </div>
              <div className="text-xs text-slate-200 mt-0.5">
                Reserve your official pass
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => onSelectSection('showroom')}
            className="min-h-[76px] p-4 rounded-2xl bg-[#0b1b3a] hover:bg-blue-900/55 border border-blue-600/70 hover:border-blue-400 text-left flex items-center gap-3.5 cursor-pointer transition-all shadow-md"
          >
            <div className="w-11 h-11 rounded-xl bg-blue-600/25 border border-blue-400/50 flex items-center justify-center shrink-0">
              <Car className="w-6 h-6 text-blue-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-snug">
                3. Shop Tesla Cars
              </div>
              <div className="text-xs text-slate-200 mt-0.5">
                Cars, merch &amp; flying car
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-300 shrink-0" />
          </button>

          <button
            type="button"
            onClick={onOpenInbox}
            className="min-h-[76px] p-4 rounded-2xl bg-[#0b1b3a] hover:bg-blue-900/55 border border-blue-600/70 hover:border-blue-400 text-left flex items-center gap-3.5 cursor-pointer transition-all shadow-md"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-600/20 border border-emerald-400/50 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6 text-emerald-300" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold text-white leading-snug">
                4. Messages &amp; Help
              </div>
              <div className="text-xs text-slate-200 mt-0.5">
                {unreadInboxCount > 0 ? `${unreadInboxCount} unread message(s)` : 'Read inbox or ask desk'}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-blue-300 shrink-0" />
          </button>
        </div>
      </div>

      {/* UNIQUE INTERACTIVE FEATURE SPOTLIGHTS (DISPLAYING LIVE FEATURES DIRECTLY ON SITE) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">Featured Live Experiences</h2>
            <p className="text-xs sm:text-sm text-slate-300">
              Preview live markets, flagship engineering, and humanitarian initiatives directly below.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Spotlight 1: Sealed Christmas Mystery Gift Wheel */}
          <div className="rounded-2xl bg-[#08142b]/95 border border-red-500/60 hover:border-amber-400 transition-all overflow-hidden flex flex-col justify-between shadow-lg">
            <div className="relative aspect-[16/9] bg-[#040a18] overflow-hidden">
              <img
                src={normalizePhotoSrc(christmasVaultImg)}
                alt="Sealed Christmas Velvet Mystery Gift Boxes"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={(e) => handleImageFallback(e)}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08142b] via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono">
                <span className="text-white font-bold">Christmas Mystery Wheel</span>
                <span className="text-amber-300 font-bold">Gifts Sealed Until Win</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Spin the holiday wheel using Spin Coins—prizes stay sealed and are revealed only
                when you land on a winning slot.
              </p>

              <button
                type="button"
                onClick={() => onSelectSection('christmas-gifts')}
                className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center justify-between cursor-pointer transition-all"
              >
                <span>Open Christmas Gift Wheel</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>

          {/* Spotlight 2: Tesla Model S Plaid & Flying Roadster */}
          <div className="rounded-2xl bg-[#08142b]/95 border border-blue-800/60 hover:border-blue-500/70 transition-all overflow-hidden flex flex-col justify-between shadow-lg">
            <div className="relative aspect-[16/9] bg-[#040a18] overflow-hidden">
              <img
                src={normalizePhotoSrc(flagshipCarImg)}
                alt="2026 Tesla Model S Plaid"
                loading="eager"
                decoding="async"
                onError={(e) => handleImageFallback(e)}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08142b] via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono">
                <span className="text-white font-bold">Model S Plaid · Flying Roadster</span>
                <span className="text-blue-300 font-bold">0–60 &lt; 1.0s</span>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Configure flagship Tesla vehicles or explore SpaceX cold-gas thruster specs in the
                Flying Roadster Flight Lab.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onSelectSection('showroom')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#040a18] hover:bg-blue-950/70 border border-blue-700/80 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Car className="w-4 h-4" />
                  <span>Tesla Fleet</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('flying-roadster')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#040a18] hover:bg-blue-950/70 border border-blue-700/80 text-xs sm:text-sm font-semibold text-red-200 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Wind className="w-4 h-4" />
                  <span>Flying Car</span>
                </button>
              </div>
            </div>
          </div>

          {/* Spotlight 3: Global Relief Charity NGO & TSLA Equity */}
          <div className="rounded-2xl bg-[#08142b]/95 border border-blue-800/60 hover:border-blue-500/70 transition-all overflow-hidden flex flex-col justify-between shadow-lg">
            <div className="relative aspect-[16/9] bg-[#040a18] overflow-hidden">
              <img
                src={normalizePhotoSrc(reliefShowcaseImg)}
                alt="Global Humanitarian Relief Field Aid"
                loading="eager"
                decoding="async"
                onError={(e) => handleImageFallback(e)}
                className="w-full h-full object-cover object-center hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08142b] via-transparent to-transparent" />
              <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-[11px] font-mono">
                <span className="text-white font-bold">Global Relief &amp; TSLA Equity</span>
                <span className="text-emerald-300 font-bold tabular-nums">
                  TSLA ${formatUsd(simulatedSharePrice)}
                </span>
              </div>
            </div>

            <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                Direct humanitarian mission support worldwide alongside official NASDAQ: TSLA DRS
                share allocations and certificates.
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={onOpenCharity}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#040a18] hover:bg-blue-950/70 border border-blue-700/80 text-xs sm:text-sm font-semibold text-rose-200 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4" />
                  <span>Charity NGO</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSelectSection('shares')}
                  className="min-h-[44px] py-2.5 px-3 rounded-xl bg-[#040a18] hover:bg-blue-950/70 border border-blue-700/80 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <TrendingUp className="w-4 h-4" />
                  <span>TSLA Shares</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* VISUAL ARCHIVAL GALLERY PREVIEW STRIP */}
      {featuredGallery.length > 0 && (
        <div className="rounded-2xl bg-[#071226]/90 border border-blue-900/60 p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <Camera className="w-4 h-4 text-blue-300" />
                <span>Featured Moments Archive</span>
              </h2>
              <p className="text-xs text-slate-400">
                Tap any capture to inspect fullscreen, or open all {galleryCount} archival items.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectSection('gallery')}
              className="text-xs font-semibold text-blue-300 hover:text-white flex items-center gap-1 cursor-pointer shrink-0"
            >
              <span>View All ({galleryCount})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featuredGallery.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(idx)}
                className="group relative aspect-[16/10] rounded-xl overflow-hidden bg-[#040a18] border border-blue-900/60 hover:border-blue-400/70 text-left cursor-pointer"
              >
                <img
                  src={normalizePhotoSrc(item.image)}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => handleImageFallback(e)}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040a18]/90 via-transparent to-transparent" />
                <span className="absolute bottom-2 left-2.5 right-2.5 text-[11px] font-semibold text-white truncate">
                  {item.title}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAP-TO-OPEN FEATURES DIRECTORY */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-blue-900/50 pb-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-white">
              All Platform Sections
            </h2>
            <p className="text-xs sm:text-sm text-slate-200">
              Choose a category or tap any card below to open it.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 bg-[#050d21] p-1.5 rounded-xl border border-blue-800/70">
            {[
              { id: 'all' as const, label: 'Show All' },
              { id: 'markets' as const, label: 'Shares & Rewards' },
              { id: 'tesla' as const, label: 'Tesla & SpaceX' },
              { id: 'portals' as const, label: 'VIP, Orders & Aid' },
            ].map((tab) => {
              const active = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow'
                      : 'text-slate-200 hover:text-white hover:bg-blue-950/60'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTiles.map((tile) => {
            const Icon = tile.icon;
            const isLocked = Boolean(tile.requiresMember && !currentUser);
            return (
              <button
                key={tile.id}
                type="button"
                onClick={tile.onTap}
                className="group text-left p-5 rounded-2xl bg-[#071226]/95 hover:bg-[#0b1b3a] border border-blue-800/70 hover:border-blue-400 transition-all cursor-pointer flex flex-col justify-between gap-4 shadow-md"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-slate-300">
                    <span className="flex items-center gap-1.5 text-blue-200 font-semibold">
                      <Icon className="w-4 h-4 text-red-400 shrink-0" />
                      <span>{tile.category}</span>
                    </span>
                    <span className="text-white font-bold tabular-nums truncate">
                      {tile.metaText}
                    </span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-white group-hover:text-blue-200 transition-colors">
                    {tile.label}
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{tile.description}</p>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-blue-800/60 text-xs sm:text-sm font-bold text-blue-200 group-hover:text-white transition-colors">
                  <span>{isLocked ? 'Sign Up Free to Open' : 'Tap Here to Open'}</span>
                  {isLocked ? (
                    <Lock className="w-4 h-4 text-slate-300 group-hover:text-blue-200" />
                  ) : (
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
