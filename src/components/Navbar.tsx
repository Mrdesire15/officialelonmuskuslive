import React, { useState, useRef, useEffect } from 'react';
import {
  Award,
  Sliders,
  Menu,
  X as CloseIcon,
  ChevronRight,
  Mail,
  Lock,
  TrendingUp,
  Sparkles,
  Rocket,
  Wind,
  Car,
  Camera,
  ShoppingBag,
  Percent,
  HeartHandshake,
  Bell,
  BellRing,
  UserPlus,
  Wallet,
  Share2,
  LayoutGrid,
  Home,
  Type,
  Gift,
} from 'lucide-react';
import { PageId } from '../types';
import { PAGES_CONFIG } from '../data/pagesData';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { PWAInstallButton } from './PWAInstallButton';
import type { FeatureKey } from './FeatureHub';
import { formatUsd } from '../utils/safeStorage';

const LARGE_TEXT_STORAGE_KEY = 'elon_easy_large_text_v1';

interface NavbarProps {
  onOpenContentStudio: () => void;
  onOpenRsvp: () => void;
  onOpenMyOrders: () => void;
  onPreOrderRoadster: () => void;
  onOpenInbox: () => void;
  inboxUnreadCount: number;
  onOpenAdminPortal: () => void;
  galleryCount: number;
  ordersCount: number;
  isAdmin?: boolean;
  activeFeature: FeatureKey;
  onSelectFeature: (feature: FeatureKey) => void;
  activePage: PageId;
  onSelectPage: (pageId: PageId) => void;
  onOpenReferralModal?: () => void;
  commissionPercent?: number;
  onOpenCharity?: () => void;
  onOpenNotificationSettings?: () => void;
  phoneNotificationsReady?: boolean;
  soundEnabled?: boolean;
  currentUser?: MemberAccountSnapshot | null;
  onOpenAuthModal?: (initialTab?: 'register' | 'signin') => void;
  memberWalletBalance?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenContentStudio,
  onOpenRsvp,
  onOpenMyOrders,
  onPreOrderRoadster,
  onOpenInbox,
  inboxUnreadCount,
  onOpenAdminPortal,
  ordersCount,
  isAdmin = false,
  activeFeature,
  onSelectFeature,
  onSelectPage,
  onOpenReferralModal,
  commissionPercent = 5,
  onOpenCharity,
  onOpenNotificationSettings,
  phoneNotificationsReady = false,
  soundEnabled = true,
  currentUser = null,
  onOpenAuthModal,
  memberWalletBalance = 0,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [largeText, setLargeText] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(LARGE_TEXT_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('easy-large-text', largeText);
    try {
      window.localStorage.setItem(LARGE_TEXT_STORAGE_KEY, String(largeText));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [largeText]);

  const getPageIcon = (iconName: string, className: string) => {
    switch (iconName) {
      case 'gift':
        return <Gift className={className} />;
      case 'sparkles':
        return <Sparkles className={className} />;
      case 'rocket':
        return <Rocket className={className} />;
      case 'wind':
        return <Wind className={className} />;
      case 'car':
        return <Car className={className} />;
      case 'trending-up':
        return <TrendingUp className={className} />;
      case 'camera':
        return <Camera className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  const handleFeatureSelect = (feature: FeatureKey) => {
    if (feature === 'hub' || feature === 'socials') {
      onSelectFeature(feature);
    } else {
      onSelectPage(feature);
    }
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogoTap = () => {
    logoTapCountRef.current += 1;

    if (logoTapTimerRef.current !== null) {
      window.clearTimeout(logoTapTimerRef.current);
    }

    if (logoTapCountRef.current >= 4) {
      logoTapCountRef.current = 0;
      logoTapTimerRef.current = null;
      setMenuOpen(false);
      onOpenAdminPortal();
      return;
    }

    logoTapTimerRef.current = window.setTimeout(() => {
      logoTapCountRef.current = 0;
      logoTapTimerRef.current = null;
    }, 2500);

    if (activeFeature !== 'hub') {
      onSelectFeature('hub');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setMenuOpen(false);
  };

  const quickNavLinks: { id: FeatureKey; label: string; icon: React.ReactNode }[] = [
    { id: 'hub', label: 'Home', icon: <Home className="w-4 h-4 shrink-0" /> },
    { id: 'christmas-gifts', label: 'Christmas Gifts', icon: <Gift className="w-4 h-4 shrink-0 text-amber-300" /> },
    { id: 'shares', label: 'Tesla Shares', icon: <TrendingUp className="w-4 h-4 shrink-0 text-emerald-400" /> },
    { id: 'showroom', label: 'Tesla Cars', icon: <Car className="w-4 h-4 shrink-0 text-blue-300" /> },
    { id: 'flying-roadster', label: 'Flying Car', icon: <Wind className="w-4 h-4 shrink-0 text-red-400" /> },
  ];

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-[#050d21]/95 backdrop-blur-2xl border-b border-blue-900/60 shadow-lg transition-all">
        {/* Subtle 2px Accent Hairline */}
        <div className="h-[2px] w-full us-flag-strip" />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          {/* Clean 3-Zone Top Bar */}
          <div className="h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-5">
            {/* Zone 1: Brand Title */}
            <button
              type="button"
              onClick={handleLogoTap}
              className="flex items-center gap-2.5 sm:gap-3 group text-left cursor-pointer shrink-0 select-none min-h-[44px]"
              title="Return to Main Home Screen"
            >
              <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 via-blue-700 to-red-600 border border-white/20 flex items-center justify-center text-white font-display font-black text-base sm:text-lg shadow-sm group-hover:scale-105 transition-transform shrink-0">
                X
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display font-black text-xs sm:text-sm tracking-wider text-white group-hover:text-blue-300 transition-colors whitespace-nowrap">
                  ELON MUSK
                </span>
                <span className="hidden min-[460px]:block text-[10px] font-mono tracking-normal sm:tracking-wider text-blue-300/95 whitespace-nowrap">
                  Tap Here for Home
                </span>
              </div>
            </button>

            {/* Zone 2: Clean Single-Line Nav Pills */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-1.5 text-sm font-semibold"
            >
              {quickNavLinks.map((link) => {
                const isActive = activeFeature === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => handleFeatureSelect(link.id)}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-blue-600/30 border-blue-400/80 text-white shadow-sm'
                        : 'bg-transparent border-transparent text-slate-200 hover:text-white hover:bg-[#08152e] hover:border-blue-800/70'
                    }`}
                  >
                    {link.icon}
                    <span>{link.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Focused Actions (Large Text, Inbox, Account, Menu) */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLargeText((prev) => !prev)}
                aria-pressed={largeText}
                className={`min-h-[42px] flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-bold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  largeText
                    ? 'bg-blue-600 border-blue-300 text-white shadow-sm'
                    : 'bg-[#08152e] hover:bg-blue-900/50 border-blue-800/70 text-blue-100 hover:text-white'
                }`}
                title={largeText ? 'Switch back to normal text size' : 'Make all text larger and easier to read'}
              >
                <Type className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{largeText ? 'Large Text: ON' : 'A+ Larger Text'}</span>
                <span className="sm:hidden">{largeText ? 'A+ ON' : 'A+'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenInbox}
                className="min-h-[42px] flex items-center gap-1.5 px-2.5 sm:px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#08152e] hover:bg-blue-900/50 border border-blue-800/70 text-blue-100 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                title="Open Messages Inbox"
              >
                <Mail className="w-4 h-4 text-blue-300" />
                <span className="hidden sm:inline">Messages</span>
                {inboxUnreadCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-red-600 text-white tabular-nums">
                    {inboxUnreadCount}
                  </span>
                )}
              </button>

              {onOpenAuthModal && (
                <button
                  type="button"
                  onClick={() => onOpenAuthModal(currentUser ? 'signin' : 'register')}
                  className={`min-h-[42px] flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    currentUser
                      ? 'bg-[#08152e] border-emerald-500/55 text-emerald-200 hover:border-emerald-400 hover:text-white'
                      : 'bg-gradient-to-r from-blue-600 to-red-600 border-white/20 text-white hover:brightness-110'
                  }`}
                >
                  {currentUser ? (
                    <>
                      <Wallet className="w-4 h-4 text-emerald-300" />
                      <span className="max-w-[90px] truncate tabular-nums">
                        {memberWalletBalance > 0
                          ? `$${formatUsd(memberWalletBalance, false)}`
                          : currentUser.displayName?.split(' ')[0] || 'Account'}
                      </span>
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      <span>Sign Up</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className={`min-h-[42px] px-3 py-2 rounded-xl border transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 text-xs sm:text-sm font-bold ${
                  menuOpen
                    ? 'bg-blue-600 border-blue-300 text-white'
                    : 'bg-[#08152e] hover:bg-blue-900/50 border-blue-700/80 text-white'
                }`}
                aria-label="Open All Sections Menu"
                aria-expanded={menuOpen}
                title="Open Full Menu of All Sections"
              >
                {menuOpen ? <CloseIcon className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                <span>{menuOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Expandable Clean Menu Drawer */}
        {menuOpen && (
          <div className="border-t border-blue-800/70 bg-[#050d21]/98 backdrop-blur-2xl animate-fadeIn max-h-[82vh] overflow-y-auto">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-4">
              {/* Top Quick Controls Inside Menu */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-blue-900/60">
                <button
                  type="button"
                  onClick={() => handleFeatureSelect('hub')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-700 hover:brightness-110 text-white text-sm font-bold flex items-center gap-2 cursor-pointer shadow-md"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Return to Main Home Screen</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLargeText((prev) => !prev)}
                  className={`min-h-[44px] px-4 py-2 rounded-xl border text-sm font-bold flex items-center gap-2 cursor-pointer transition-colors ${
                    largeText
                      ? 'bg-blue-600/30 border-blue-400 text-white'
                      : 'bg-[#08152e] border-blue-800/70 text-blue-100 hover:text-white'
                  }`}
                >
                  <Type className="w-4 h-4 text-blue-300" />
                  <span>{largeText ? 'Large Text Mode: ON (Tap to Reset)' : 'Turn ON Extra-Large Text'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Chapters */}
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="text-xs sm:text-sm font-bold text-blue-200">
                    All Main Sections (Tap any section to open)
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAGES_CONFIG.map((page) => {
                      const isActive = activeFeature === page.id;
                      const isLockedChapter =
                        !currentUser && page.id !== 'executive' && page.id !== 'christmas-gifts';
                      return (
                        <button
                          key={page.id}
                          type="button"
                          onClick={() => handleFeatureSelect(page.id)}
                          className={`min-h-[52px] flex items-center justify-between p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                            isActive
                              ? 'bg-blue-600/30 border-blue-400 text-white'
                              : 'bg-[#08152e] border-blue-800/70 text-slate-100 hover:border-blue-500 hover:bg-blue-950/60'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-blue-300 shrink-0">
                              {getPageIcon(page.iconName, 'w-5 h-5')}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-white truncate flex items-center gap-1.5">
                                <span>
                                  {page.numberStr}. {page.shortLabel}
                                </span>
                                {isLockedChapter && (
                                  <Lock className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-blue-300 shrink-0" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Direct Portals */}
                <div className="lg:col-span-5 space-y-2.5">
                  <div className="text-xs sm:text-sm font-bold text-blue-200">Helpful Quick Portals</div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onOpenRsvp();
                      setMenuOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                  >
                    <Award className="w-4 h-4 text-red-400 shrink-0" />
                    <span className="truncate">VIP Passes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onPreOrderRoadster();
                      setMenuOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                  >
                    <Wind className="w-4 h-4 text-blue-300 shrink-0" />
                    <span className="truncate">Pre-Order Car</span>
                  </button>

                  {onOpenCharity && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenCharity();
                        setMenuOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                    >
                      <HeartHandshake className="w-4 h-4 text-rose-400 shrink-0" />
                      <span className="truncate">Charity NGO</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onOpenMyOrders();
                      setMenuOpen(false);
                    }}
                    className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                  >
                    <ShoppingBag className="w-4 h-4 text-blue-300 shrink-0" />
                    <span className="truncate">
                      Orders {ordersCount > 0 ? `(${ordersCount})` : ''}
                    </span>
                  </button>

                  {onOpenReferralModal && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenReferralModal();
                        setMenuOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left tabular-nums"
                    >
                      <Percent className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span className="truncate">Referrals ({commissionPercent}%)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleFeatureSelect('socials')}
                    className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                  >
                    <Share2 className="w-4 h-4 text-blue-300 shrink-0" />
                    <span className="truncate">Official Socials</span>
                  </button>

                  {onOpenNotificationSettings && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenNotificationSettings();
                        setMenuOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-900/60 text-xs font-semibold text-white flex items-center gap-2 cursor-pointer text-left"
                      title={soundEnabled ? 'Alerts & Sound Active' : 'Alerts & Sound Muted'}
                    >
                      {phoneNotificationsReady ? (
                        <BellRing className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Bell className="w-4 h-4 text-blue-300 shrink-0" />
                      )}
                      <span className="truncate">Phone Alerts</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        onOpenContentStudio();
                        setMenuOpen(false);
                      }}
                      className="p-2.5 rounded-xl bg-[#08152e] hover:bg-blue-900/40 border border-blue-700/70 text-xs font-semibold text-blue-200 flex items-center gap-2 cursor-pointer text-left"
                    >
                      <Sliders className="w-4 h-4 text-blue-400 shrink-0" />
                      <span className="truncate">Content Studio</span>
                    </button>
                  )}
                </div>

                <div className="pt-1">
                  <PWAInstallButton className="w-full py-2.5 text-sm" />
                </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* MOBILE & TABLET QUICK NAVIGATION BAR (64px high-visibility tap targets) */}
      <nav
        aria-label="Mobile Quick Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#050d21]/98 backdrop-blur-xl border-t border-blue-800/80 grid grid-cols-5 items-stretch shadow-2xl"
      >
        <button
          type="button"
          onClick={() => handleFeatureSelect('hub')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
            activeFeature === 'hub'
              ? 'text-white bg-blue-600/25 border-t-2 border-blue-400'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Home className="w-5 h-5" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={() => handleFeatureSelect('christmas-gifts')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
            activeFeature === 'christmas-gifts'
              ? 'text-white bg-red-600/25 border-t-2 border-amber-300'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Gift className="w-5 h-5 text-amber-300" />
          <span className="truncate max-w-[70px]">Gifts</span>
        </button>

        <button
          type="button"
          onClick={() => handleFeatureSelect('shares')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
            activeFeature === 'shares'
              ? 'text-white bg-blue-600/25 border-t-2 border-blue-400'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          <span>Shares</span>
        </button>

        <button
          type="button"
          onClick={() => handleFeatureSelect('showroom')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold cursor-pointer transition-colors ${
            activeFeature === 'showroom'
              ? 'text-white bg-blue-600/25 border-t-2 border-blue-400'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Car className="w-5 h-5 text-blue-300" />
          <span>Cars</span>
        </button>

        <button
          type="button"
          onClick={onOpenInbox}
          className="relative flex flex-col items-center justify-center gap-1 text-[11px] font-bold text-slate-300 hover:text-white cursor-pointer transition-colors"
        >
          <Mail className="w-5 h-5 text-blue-300" />
          <span>Messages</span>
          {inboxUnreadCount > 0 && (
            <span className="absolute top-1.5 right-3 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center">
              {inboxUnreadCount}
            </span>
          )}
        </button>
      </nav>
    </>
  );
};
