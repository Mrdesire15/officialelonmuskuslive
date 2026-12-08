/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowLeft,
  ArrowUp,
  BellRing,
  Mail,
  X,
} from 'lucide-react';
import { 
  INITIAL_PROFILE, 
  INITIAL_COMPANIES, 
  INITIAL_FLYING_CAR_SPECS, 
  INITIAL_GALLERY 
} from './data/initialData';
import { TESLA_VEHICLES } from './data/teslaVehicles';
import { 
  ProfileData, 
  CompanyData, 
  FlyingCarSpecData, 
  GalleryImageData,
  TeslaVehicle,
  TeslaOrder,
  TeslaShareOrder,
  SharePriceAlert,
  InAppInboxMessage,
  InAppReply,
  VipPassRequest,
  ReferralConversion,
  PaymentAccountRequest,
  AdminPaymentAccounts,
  CharityDonationRequest,
  CharitySupportRequest,
  MerchProduct,
  OfficialWalletSymbol,
  WalletLoadRequest,
  BitcoinInvestmentRecord,
  BtcPriceAlert,
  ChristmasGiftClaim,
  SpinCoinRechargeRequest,
  PageId
} from './types';
import {
  computeMemberWalletStats,
  formatCompanyWalletsSummary,
  mergeCompanyWallets,
} from './data/officialWallets';
import {
  appendVisitorLocation,
  getCachedVisitorLocation,
  resolveVisitorLocationString,
} from './utils/visitorLocation';
import {
  safeReadStorage,
  safeWriteStorage,
  isArrayGuard,
  roundUsd,
  formatUsd,
  formatBtc,
} from './utils/safeStorage';
import { PAGES_CONFIG } from './data/pagesData';
import { Navbar } from './components/Navbar';
import { PagePaginationFooter } from './components/PagePaginationFooter';
import { HeroSection } from './components/HeroSection';
import { AboutCompaniesSection } from './components/AboutCompaniesSection';
import { FlyingRoadsterSection } from './components/FlyingRoadsterSection';
import { TeslaShowroomSection } from './components/TeslaShowroomSection';
import { TeslaSharesSection } from './components/TeslaSharesSection';
import { ChristmasGiftSection } from './components/ChristmasGiftSection';
import { GallerySection } from './components/GallerySection';
import { LightboxModal } from './components/LightboxModal';
import { CaptionEditorModal } from './components/CaptionEditorModal';
import { AddPhotoModal } from './components/AddPhotoModal';
import { ContentStudioModal } from './components/ContentStudioModal';
import { TeslaOrderModal } from './components/TeslaOrderModal';
import { MerchOrderModal } from './components/MerchOrderModal';
import { MyOrdersModal } from './components/MyOrdersModal';
import { RsvpModal, VipTier } from './components/RsvpModal';
import { ExecutiveChatWidget } from './components/ExecutiveChatWidget';
import { InAppInboxModal } from './components/InAppInboxModal';
import { HiddenAdminPortalModal } from './components/HiddenAdminPortalModal';
import { TeslaSharePurchaseModal } from './components/TeslaSharePurchaseModal';
import { ShareCertificateModal } from './components/ShareCertificateModal';
import { ReferralModal } from './components/ReferralModal';
import { MemberReferralDashboardModal } from './components/MemberReferralDashboardModal';
import { CharityDonationModal } from './components/CharityDonationModal';
import { NotificationSettingsModal } from './components/NotificationSettingsModal';
import { MemberAuthModal } from './components/MemberAuthModal';
import { SiteLockoutScreen } from './components/SiteLockoutScreen';
import { Footer } from './components/Footer';
import { FeatureHub, FeatureKey } from './components/FeatureHub';
import { OfficialSocialsSection } from './components/OfficialSocialsSection';
import { OfflineIndicator } from './components/PWAInstallButton';
import { handleImageFallback, normalizePhotoSrc } from './utils/photoHelper';
import {
  MemberAccountSnapshot,
  subscribeToMemberAuth,
} from './utils/memberAuth';
import {
  getLockoutStatus,
  LockoutStatus,
  subscribeToLockoutChange,
} from './utils/securityLockout';
import {
  DevicePermissionState,
  SoundTone,
  dispatchAppNotification,
  getNotificationPermissionState,
  getSavedPhoneAlertsEnabled,
  getSavedSoundEnabled,
  initNotificationAudioUnlocker,
  requestPhoneNotificationPermission,
  savePhoneAlertsEnabled,
  saveSoundEnabled,
} from './utils/deviceNotifications';

const STORAGE_KEYS = {
  PROFILE: 'elon_meet_profile_v1',
  COMPANIES: 'elon_meet_companies_v1',
  SPECS: 'elon_meet_specs_v1',
  GALLERY: 'elon_meet_gallery_v1',
  ORDERS: 'elon_meet_orders_v1',
  SHARES: 'elon_meet_shares_v1',
  PRICE_ALERTS: 'elon_meet_price_alerts_v1',
  INBOX: 'elon_meet_inbox_v1',
  CUSTOM_CARS: 'elon_meet_custom_cars_v1',
  VIP_REQUESTS: 'elon_meet_vip_requests_v1',
  REFERRAL_CODE: 'elon_meet_referral_code_v1',
  APPLIED_REFERRAL_CODE: 'elon_meet_applied_referral_v1',
  COMMISSION_PERCENT: 'elon_meet_commission_pct_v1',
  REFERRAL_CONVERSIONS: 'elon_meet_referral_conversions_v1',
  ACCOUNT_REQUESTS: 'elon_meet_account_requests_v1',
  ADMIN_PAYMENT_ACCOUNTS: 'elon_meet_admin_payment_accounts_v1',
  CHARITY_DONATIONS: 'elon_meet_charity_donations_v1',
  CHARITY_SUPPORT: 'elon_meet_charity_support_v1',
  WALLET_LOAD_REQUESTS: 'elon_meet_wallet_loads_v1',
  MEMBER_WALLET_BALANCES: 'elon_meet_wallet_balances_v1',
  BTC_INVESTMENTS: 'elon_meet_btc_investments_v1',
  BTC_PRICE_ALERTS: 'elon_meet_btc_price_alerts_v1',
  CHRISTMAS_GIFTS: 'elon_meet_christmas_gifts_v1',
  SPIN_COINS: 'elon_meet_spin_coins_v1',
  SPIN_COIN_RECHARGES: 'elon_meet_spin_coin_recharges_v1',
  FREE_WELCOME_SPINS: 'elon_meet_free_welcome_spins_v1',
  SPIN_V2_MIGRATED: 'elon_meet_spin_v2_migrated_v1',
};

function generateVisitorReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let part1 = '';
  let part2 = '';
  for (let i = 0; i < 4; i++) {
    part1 += chars[Math.floor(Math.random() * chars.length)];
  }
  for (let i = 0; i < 2; i++) {
    part2 += chars[Math.floor(Math.random() * chars.length)];
  }
  return `ELON-${part1}-${part2}`;
}

const INITIAL_INBOX_MESSAGES: InAppInboxMessage[] = [
  {
    id: 'msg-welcome-01',
    sender: 'concierge',
    senderName: 'Executive Concierge Desk',
    subject: 'Welcome to Executive Fleet & In-App Command',
    body: 'Greetings. This official terminal gives you direct, unmediated access to executive briefings, the aerospace Tesla Flying Roadster reservation program, and priority vehicle production queueing.\n\nAll vehicle reservation payments, account provisioning requests, and wires are sent directly to the Elon Musk Official Management Table for verification and chassis VIN allocation. You can message the table directly here and reply inside the app anytime without third-party email.',
    category: 'general',
    read: false,
    timestamp: new Date().toISOString(),
    timeStr: 'Today',
    replies: [
      {
        id: 'reply-concierge-01',
        sender: 'concierge',
        senderName: 'Concierge Protocol',
        body: 'Tip: Click "Pre-Order Flying Car" at top right to configure cold-gas rocket thruster options and submit your reservation.',
        timestamp: new Date().toISOString(),
        timeStr: 'Today',
      }
    ],
  },
  {
    id: 'msg-treasury-notice',
    sender: 'concierge',
    senderName: 'Tesla Central Treasury Desk',
    subject: 'Direct In-App Payment Approval & VIN Allocation Protocol',
    body: 'Notice to vehicle buyers: To ensure strict allocation integrity, all Wire/ACH transfer account requests, crypto escrow settlements, and deposits are sent directly to the Elon Musk Official Management Table for account provisioning and verification.\n\nUpon submission of an order, your reservation VIN will enter "Pending Verification" status. You will receive an instant approval dispatch and build certificate right in this messaging inbox.',
    category: 'payment_approval',
    read: true,
    timestamp: new Date().toISOString(),
    timeStr: 'Today',
    replies: [],
  },
];

export default function App() {
  // Profile state with local storage fallback
  const [profile, setProfile] = useState<ProfileData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROFILE);
      if (saved) {
        const parsed: ProfileData = JSON.parse(saved);
        // Ensure new official theme display photo takes effect if previous default was stored
        if (!parsed.portrait || parsed.portrait === '/assets/aistudio/elo_e882ff2e.webp' || parsed.portrait.includes('OIP__19__b4ca5349')) {
          parsed.portrait = INITIAL_PROFILE.portrait;
        }
        return parsed;
      }
      return INITIAL_PROFILE;
    } catch {
      return INITIAL_PROFILE;
    }
  });

  // Companies state
  const [companies, setCompanies] = useState<CompanyData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPANIES);
      return saved ? JSON.parse(saved) : INITIAL_COMPANIES;
    } catch {
      return INITIAL_COMPANIES;
    }
  });

  // Flying Car Specs state
  const [specs, setSpecs] = useState<FlyingCarSpecData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SPECS);
      return saved ? JSON.parse(saved) : INITIAL_FLYING_CAR_SPECS;
    } catch {
      return INITIAL_FLYING_CAR_SPECS;
    }
  });

  // Gallery Images state (populated with the uploaded photos with DOGE photo as #1 and contemplation photo in gallery)
  const [gallery, setGallery] = useState<GalleryImageData[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GALLERY);
      if (saved) {
        let parsed: GalleryImageData[] = JSON.parse(saved);
        const hasDogeFirst = parsed.length > 0 && parsed[0].image.includes('OIP__19__b4ca5349');
        if (!hasDogeFirst) {
          const filtered = parsed.filter(item => !item.image.includes('OIP__19__b4ca5349'));
          parsed = [INITIAL_GALLERY[0], ...filtered];
        }
        const hasContemplation = parsed.some(item => item.image.includes('OIP__20__21234731'));
        if (!hasContemplation && INITIAL_GALLERY[1]) {
          parsed.splice(1, 0, INITIAL_GALLERY[1]);
        }
        return parsed.map((item) => ({
          ...item,
          image: normalizePhotoSrc(item.image),
        }));
      }
      return INITIAL_GALLERY;
    } catch {
      return INITIAL_GALLERY;
    }
  });

  // Tesla Vehicle Orders State (persisted to localStorage)
  const [orders, setOrders] = useState<TeslaOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // In-App Messaging Inbox State (persisted to localStorage)
  const [inboxMessages, setInboxMessages] = useState<InAppInboxMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INBOX);
      return saved ? JSON.parse(saved) : INITIAL_INBOX_MESSAGES;
    } catch {
      return INITIAL_INBOX_MESSAGES;
    }
  });

  // Admin Custom Car Listings State (persisted to localStorage)
  const [customCars, setCustomCars] = useState<TeslaVehicle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_CARS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Claimed Christmas Fan Gifts State (persisted to localStorage)
  const [claimedGifts, setClaimedGifts] = useState<ChristmasGiftClaim[]>(() => {
    const saved = safeReadStorage<ChristmasGiftClaim[]>(STORAGE_KEYS.CHRISTMAS_GIFTS, []);
    return isArrayGuard<ChristmasGiftClaim>(saved) ? saved : [];
  });

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.CHRISTMAS_GIFTS, claimedGifts);
  }, [claimedGifts]);

  const [spinCoinRecharges, setSpinCoinRecharges] = useState<SpinCoinRechargeRequest[]>(() => {
    const saved = safeReadStorage<SpinCoinRechargeRequest[]>(STORAGE_KEYS.SPIN_COIN_RECHARGES, []);
    return isArrayGuard<SpinCoinRechargeRequest>(saved) ? saved : [];
  });

  // 3 Free Welcome Spins before needing to buy Spin Coins
  const [freeSpinsRemaining, setFreeSpinsRemaining] = useState<number>(() => {
    try {
      const migrated = localStorage.getItem(STORAGE_KEYS.SPIN_V2_MIGRATED);
      if (!migrated) {
        localStorage.setItem(STORAGE_KEYS.FREE_WELCOME_SPINS, '3');
        return 3;
      }
      const saved = localStorage.getItem(STORAGE_KEYS.FREE_WELCOME_SPINS);
      if (saved === null) return 3;
      const parsed = Number(saved);
      return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 3;
    } catch {
      return 3;
    }
  });

  // Purchased Spin Coin Balance (0 until recharged & verified, or preserved if recharges already approved)
  const [spinCoinBalance, setSpinCoinBalance] = useState<number>(() => {
    try {
      const migrated = localStorage.getItem(STORAGE_KEYS.SPIN_V2_MIGRATED);
      if (!migrated) {
        const savedRecharges = safeReadStorage<SpinCoinRechargeRequest[]>(
          STORAGE_KEYS.SPIN_COIN_RECHARGES,
          []
        );
        const hasApprovedRecharge =
          isArrayGuard<SpinCoinRechargeRequest>(savedRecharges) &&
          savedRecharges.some((r) => r.status === 'approved');
        localStorage.setItem(STORAGE_KEYS.SPIN_V2_MIGRATED, 'true');
        if (!hasApprovedRecharge) {
          localStorage.setItem(STORAGE_KEYS.SPIN_COINS, '0');
          return 0;
        }
      }
      const saved = localStorage.getItem(STORAGE_KEYS.SPIN_COINS);
      if (saved === null) return 0;
      const parsed = Number(saved);
      return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FREE_WELCOME_SPINS, String(freeSpinsRemaining));
    } catch {}
  }, [freeSpinsRemaining]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SPIN_COINS, String(spinCoinBalance));
    } catch {}
  }, [spinCoinBalance]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.SPIN_COIN_RECHARGES, spinCoinRecharges);
  }, [spinCoinRecharges]);

  // Tesla TSLA Direct Share Allocations State (persisted to localStorage)
  const [shareOrders, setShareOrders] = useState<TeslaShareOrder[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SHARES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // VIP Greet & Meet Pass Requests directed to Admin (persisted to localStorage)
  const [vipRequests, setVipRequests] = useState<VipPassRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.VIP_REQUESTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Simulated Live Bitcoin (BTC/USDT) Market State & Alerts
  const [simulatedBtcPrice, setSimulatedBtcPrice] = useState<number>(96420.0);
  const [isBtcSimRunning, setIsBtcSimRunning] = useState<boolean>(true);
  const [btcInvestments, setBtcInvestments] = useState<BitcoinInvestmentRecord[]>(() =>
    safeReadStorage<BitcoinInvestmentRecord[]>(
      STORAGE_KEYS.BTC_INVESTMENTS,
      [],
      isArrayGuard<BitcoinInvestmentRecord>
    )
  );
  const [btcPriceAlerts, setBtcPriceAlerts] = useState<BtcPriceAlert[]>(() =>
    safeReadStorage<BtcPriceAlert[]>(
      STORAGE_KEYS.BTC_PRICE_ALERTS,
      [],
      isArrayGuard<BtcPriceAlert>
    )
  );

  // Simulated Live TSLA Market Price & Share Price Alerts
  const [simulatedSharePrice, setSimulatedSharePrice] = useState<number>(268.50);
  const [isMarketSimRunning, setIsMarketSimRunning] = useState<boolean>(false);
  const [priceAlerts, setPriceAlerts] = useState<SharePriceAlert[]>(() =>
    safeReadStorage<SharePriceAlert[]>(
      STORAGE_KEYS.PRICE_ALERTS,
      [],
      isArrayGuard<SharePriceAlert>
    )
  );

  // Visitor Auto-Generated Referral Code & Commission Program
  const [visitorReferralCode] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REFERRAL_CODE);
      if (saved && saved.trim()) return saved.trim().toUpperCase();
      const generated = generateVisitorReferralCode();
      localStorage.setItem(STORAGE_KEYS.REFERRAL_CODE, generated);
      return generated;
    } catch {
      return generateVisitorReferralCode();
    }
  });

  const [appliedReferralCode, setAppliedReferralCode] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const refParam = params.get('ref')?.trim().toUpperCase();
        if (refParam && /^[A-Z0-9-]{4,32}$/.test(refParam)) {
          localStorage.setItem(STORAGE_KEYS.APPLIED_REFERRAL_CODE, refParam);
          return refParam;
        }
      }
      return localStorage.getItem(STORAGE_KEYS.APPLIED_REFERRAL_CODE) || '';
    } catch {
      return '';
    }
  });

  const [commissionPercent, setCommissionPercent] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMMISSION_PERCENT);
      const parsed = saved ? Number(saved) : 5;
      return !Number.isNaN(parsed) && parsed >= 0.5 && parsed <= 50 ? parsed : 5;
    } catch {
      return 5;
    }
  });

  const [referralConversions, setReferralConversions] = useState<ReferralConversion[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.REFERRAL_CONVERSIONS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [paymentAccountRequests, setPaymentAccountRequests] = useState<PaymentAccountRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ACCOUNT_REQUESTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [adminPaymentAccounts, setAdminPaymentAccounts] = useState<AdminPaymentAccounts>(() => {
    const defaultWallets = mergeCompanyWallets();
    const defaultSummary = formatCompanyWalletsSummary(defaultWallets);
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMIN_PAYMENT_ACCOUNTS);
      if (!saved) {
        return {
          wireDetails: '',
          giftCardInstructions: '',
          cryptoAddress: defaultSummary,
          companyWallets: defaultWallets,
        };
      }
      const parsed = JSON.parse(saved) as Partial<AdminPaymentAccounts>;
      const mergedWallets = mergeCompanyWallets(parsed.companyWallets);
      return {
        wireDetails: parsed.wireDetails || '',
        giftCardInstructions: parsed.giftCardInstructions || '',
        cryptoAddress:
          parsed.cryptoAddress && parsed.cryptoAddress.trim()
            ? parsed.cryptoAddress
            : formatCompanyWalletsSummary(mergedWallets),
        companyWallets: mergedWallets,
        updatedAt: parsed.updatedAt,
      };
    } catch {
      return {
        wireDetails: '',
        giftCardInstructions: '',
        cryptoAddress: defaultSummary,
        companyWallets: defaultWallets,
      };
    }
  });

  const [walletLoadRequests, setWalletLoadRequests] = useState<WalletLoadRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.WALLET_LOAD_REQUESTS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [memberWalletBalances, setMemberWalletBalances] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MEMBER_WALLET_BALANCES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [charityDonations, setCharityDonations] = useState<CharityDonationRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHARITY_DONATIONS);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [charitySupportRequests, setCharitySupportRequests] = useState<CharitySupportRequest[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CHARITY_SUPPORT);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal control states
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editingItem, setEditingItem] = useState<GalleryImageData | null>(null);
  const [isAddPhotoOpen, setIsAddPhotoOpen] = useState<boolean>(false);
  const [isContentStudioOpen, setIsContentStudioOpen] = useState<boolean>(false);
  const [isRsvpOpen, setIsRsvpOpen] = useState<boolean>(false);
  const [rsvpDefaultTier, setRsvpDefaultTier] = useState<VipTier>('christmas-fan-card');
  const [orderingVehicle, setOrderingVehicle] = useState<TeslaVehicle | null>(null);
  const [orderingMerch, setOrderingMerch] = useState<{
    product: MerchProduct;
    initialTierId?: string;
    initialSize?: string;
  } | null>(null);
  const [isMyOrdersOpen, setIsMyOrdersOpen] = useState<boolean>(false);
  const [isInboxOpen, setIsInboxOpen] = useState<boolean>(false);
  const [isAdminPortalOpen, setIsAdminPortalOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isReferralModalOpen, setIsReferralModalOpen] = useState<boolean>(false);
  const [isMemberReferralDashboardOpen, setIsMemberReferralDashboardOpen] = useState<boolean>(false);
  const [isCharityOpen, setIsCharityOpen] = useState<boolean>(false);
  const [shareModalInitialQty, setShareModalInitialQty] = useState<number>(25);
  const [selectedShareCertOrder, setSelectedShareCertOrder] = useState<TeslaShareOrder | null>(null);
  const [lockoutStatus, setLockoutStatus] = useState<LockoutStatus>(() => getLockoutStatus());
  const [memberUser, setMemberUser] = useState<MemberAccountSnapshot | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [authModalInitialTab, setAuthModalInitialTab] = useState<'register' | 'signin'>('register');
  const [authGateNotice, setAuthGateNotice] = useState<string | null>(null);
  const pendingAuthActionRef = useRef<(() => void) | null>(null);

  const handleOpenAuthModal = (
    initialTab: 'register' | 'signin' = 'register',
    notice?: string | null
  ) => {
    if (!notice) {
      pendingAuthActionRef.current = null;
      setAuthGateNotice(null);
    } else {
      setAuthGateNotice(notice);
    }
    setAuthModalInitialTab(initialTab);
    setIsAuthModalOpen(true);
  };

  const requireMemberSignup = (
    notice: string,
    onAllowed: () => void,
    preferredTab: 'register' | 'signin' = 'register'
  ) => {
    if (memberUser) {
      onAllowed();
      return;
    }
    pendingAuthActionRef.current = onAllowed;
    setAuthGateNotice(notice);
    setAuthModalInitialTab(preferredTab);
    setIsAuthModalOpen(true);
  };

  const handleOpenRsvp = (tier?: VipTier) => {
    requireMemberSignup(
      'Sign up for a free member account to reserve the Christmas Limited Fan Card ($1,000) or VIP Greet & Meet Passes.',
      () => {
        setRsvpDefaultTier(tier || 'christmas-fan-card');
        setIsRsvpOpen(true);
      }
    );
  };

  // Mobile Phone Notifications & App Sound State
  const [isNotificationSettingsOpen, setIsNotificationSettingsOpen] = useState<boolean>(false);
  const [permissionState, setPermissionState] = useState<DevicePermissionState>(() =>
    getNotificationPermissionState()
  );
  const [phoneAlertsEnabled, setPhoneAlertsEnabled] = useState<boolean>(() =>
    getSavedPhoneAlertsEnabled()
  );
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => getSavedSoundEnabled());
  const [activePushToast, setActivePushToast] = useState<{
    id: string;
    title: string;
    body: string;
    category?: string;
  } | null>(null);
  const knownInboxIdsRef = useRef<Set<string> | null>(null);
  const knownReplyCountsRef = useRef<Map<string, number>>(new Map());
  const pushToastTimerRef = useRef<number | null>(null);

  // Active page state for arranged page-by-page experience
  const [activePage, setActivePage] = useState<PageId>(() => {
    try {
      if (typeof window !== 'undefined' && window.location.hash) {
        const hash = window.location.hash.replace('#', '');
        if (hash === 'christmas-gifts' || hash === 'gifts' || hash === 'spin') return 'christmas-gifts';
        if (hash === 'about' || hash === 'enterprises') return 'enterprises';
        if (hash === 'flying-roadster' || hash === 'flying-car') return 'flying-roadster';
        if (hash === 'showroom' || hash === 'tesla') return 'showroom';
        if (hash === 'shares' || hash === 'tsla' || hash === 'equity') return 'shares';
        if (hash === 'gallery') return 'gallery';
      }
    } catch {
      // fallback
    }
    return 'christmas-gifts';
  });

  // Slide-in transition animation direction when switching pages
  const [slideDirection, setSlideDirection] = useState<'forward' | 'backward'>('forward');

  // Tap-to-display active feature view ('hub' displays the clean Feature Hub on initial load)
  const [activeFeature, setActiveFeature] = useState<FeatureKey>('hub');

  // Admin state (requires passcode verification; never granted via URL params)
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    try {
      if (typeof window !== 'undefined') {
        return localStorage.getItem('elon_admin_access') === 'true';
      }
      return false;
    } catch {
      return false;
    }
  });

  // Keyboard shortcut opens password-protected Admin Portal (or exits admin if already unlocked)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        if (isAdmin) {
          setIsAdmin(false);
          try {
            localStorage.setItem('elon_admin_access', 'false');
          } catch {}
        } else if (!getLockoutStatus().isLocked) {
          setIsAdminPortalOpen(true);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isAdmin]);

  // Monitor 3-strike 5-minute site lockout & live countdown
  useEffect(() => {
    const sync = () => setLockoutStatus(getLockoutStatus());
    const unsub = subscribeToLockoutChange(sync);
    return unsub;
  }, []);

  useEffect(() => {
    if (!lockoutStatus.isLocked) return;
    const timer = window.setInterval(() => {
      setLockoutStatus(getLockoutStatus());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [lockoutStatus.isLocked]);

  // Listen to Member Authentication state smoothly without blocking startup
  useEffect(() => {
    const unsubscribe = subscribeToMemberAuth((member) => {
      setMemberUser(member);
      if (!member) {
        setActivePage('executive');
        setIsRsvpOpen(false);
        setOrderingVehicle(null);
        setOrderingMerch(null);
        setIsMyOrdersOpen(false);
        setIsInboxOpen(false);
        setIsShareModalOpen(false);
        setIsReferralModalOpen(false);
        setIsMemberReferralDashboardOpen(false);
        setIsCharityOpen(false);
      }
    });
    return unsubscribe;
  }, []);

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
    } catch (e) {
      console.warn('LocalStorage save failed for profile', e);
    }
  }, [profile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(companies));
    } catch (e) {
      console.warn('LocalStorage save failed for companies', e);
    }
  }, [companies]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SPECS, JSON.stringify(specs));
    } catch (e) {
      console.warn('LocalStorage save failed for specs', e);
    }
  }, [specs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GALLERY, JSON.stringify(gallery));
    } catch (e) {
      console.warn('LocalStorage save failed for gallery', e);
    }
  }, [gallery]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    } catch (e) {
      console.warn('LocalStorage save failed for orders', e);
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.INBOX, JSON.stringify(inboxMessages));
    } catch (e) {
      console.warn('LocalStorage save failed for inbox', e);
    }
  }, [inboxMessages]);

  // Unlock Web Audio API on first user gesture and sync notification permission / SW clicks
  useEffect(() => {
    const cleanupAudio = initNotificationAudioUnlocker();

    const syncPermission = () => {
      setPermissionState(getNotificationPermissionState());
    };
    window.addEventListener('focus', syncPermission);

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'OPEN_NOTIFICATION_INBOX') {
        setIsInboxOpen(true);
      }
    };
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
    }

    return () => {
      cleanupAudio();
      window.removeEventListener('focus', syncPermission);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', handleSwMessage);
      }
    };
  }, []);

  // Automatically trigger phone notifications, app chimes, and top push banner for new inbox messages & replies
  useEffect(() => {
    if (knownInboxIdsRef.current === null) {
      knownInboxIdsRef.current = new Set(inboxMessages.map((m) => m.id));
      inboxMessages.forEach((m) => {
        knownReplyCountsRef.current.set(m.id, (m.replies || []).length);
      });
      return;
    }

    const triggerAlert = (title: string, body: string, category: string, messageId: string) => {
      const upperTitle = title.toUpperCase();
      const tone: SoundTone = upperTitle.includes('APPROVED')
        ? 'approval'
        : category === 'price_alert' || upperTitle.includes('UPDATE') || upperTitle.includes('VERIFICATION')
        ? 'alert'
        : 'message';

      void dispatchAppNotification({
        title,
        body,
        tag: messageId,
        category,
        messageId,
        playSound: soundEnabled,
        soundTone: tone,
        sendToOs: phoneAlertsEnabled,
      });

      const toastId = `toast-${messageId}-${Date.now()}`;
      setActivePushToast({ id: toastId, title, body, category });
      if (pushToastTimerRef.current !== null) {
        window.clearTimeout(pushToastTimerRef.current);
      }
      pushToastTimerRef.current = window.setTimeout(() => {
        setActivePushToast((curr) => (curr?.id === toastId ? null : curr));
      }, 6000);
    };

    // Detect brand new incoming unread notifications
    for (const msg of inboxMessages) {
      if (!knownInboxIdsRef.current.has(msg.id)) {
        knownInboxIdsRef.current.add(msg.id);
        knownReplyCountsRef.current.set(msg.id, (msg.replies || []).length);
        if (!msg.read && msg.sender !== 'visitor') {
          triggerAlert(msg.subject, msg.body, msg.category, msg.id);
        }
        continue;
      }

      // Detect new incoming replies on existing threads
      const prevRepliesCount = knownReplyCountsRef.current.get(msg.id) ?? 0;
      const currentReplies = msg.replies || [];
      if (currentReplies.length > prevRepliesCount) {
        knownReplyCountsRef.current.set(msg.id, currentReplies.length);
        const latestReply = currentReplies[currentReplies.length - 1];
        if (latestReply && latestReply.sender !== 'visitor') {
          triggerAlert(
            `${latestReply.senderName}: ${msg.subject}`,
            latestReply.body,
            msg.category,
            msg.id
          );
        }
      }
    }
  }, [inboxMessages, soundEnabled, phoneAlertsEnabled]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_CARS, JSON.stringify(customCars));
    } catch (e) {
      console.warn('LocalStorage save failed for custom cars', e);
    }
  }, [customCars]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.SHARES, JSON.stringify(shareOrders));
    } catch (e) {
      console.warn('LocalStorage save failed for share orders', e);
    }
  }, [shareOrders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PRICE_ALERTS, JSON.stringify(priceAlerts));
    } catch (e) {
      console.warn('LocalStorage save failed for price alerts', e);
    }
  }, [priceAlerts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.VIP_REQUESTS, JSON.stringify(vipRequests));
    } catch (e) {
      console.warn('LocalStorage save failed for VIP requests', e);
    }
  }, [vipRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMMISSION_PERCENT, String(commissionPercent));
    } catch (e) {
      console.warn('LocalStorage save failed for commission percent', e);
    }
  }, [commissionPercent]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REFERRAL_CONVERSIONS, JSON.stringify(referralConversions));
    } catch (e) {
      console.warn('LocalStorage save failed for referral conversions', e);
    }
  }, [referralConversions]);

  useEffect(() => {
    try {
      if (appliedReferralCode) {
        localStorage.setItem(STORAGE_KEYS.APPLIED_REFERRAL_CODE, appliedReferralCode);
      }
    } catch {}
  }, [appliedReferralCode]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACCOUNT_REQUESTS, JSON.stringify(paymentAccountRequests));
    } catch (e) {
      console.warn('LocalStorage save failed for account requests', e);
    }
  }, [paymentAccountRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ADMIN_PAYMENT_ACCOUNTS, JSON.stringify(adminPaymentAccounts));
    } catch (e) {
      console.warn('LocalStorage save failed for admin payment accounts', e);
    }
  }, [adminPaymentAccounts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHARITY_DONATIONS, JSON.stringify(charityDonations));
    } catch (e) {
      console.warn('LocalStorage save failed for charity donations', e);
    }
  }, [charityDonations]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHARITY_SUPPORT, JSON.stringify(charitySupportRequests));
    } catch (e) {
      console.warn('LocalStorage save failed for charity support requests', e);
    }
  }, [charitySupportRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.WALLET_LOAD_REQUESTS, JSON.stringify(walletLoadRequests));
    } catch (e) {
      console.warn('LocalStorage save failed for wallet load requests', e);
    }
  }, [walletLoadRequests]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.MEMBER_WALLET_BALANCES, JSON.stringify(memberWalletBalances));
    } catch (e) {
      console.warn('LocalStorage save failed for member wallet balances', e);
    }
  }, [memberWalletBalances]);

  // Simulated Market Feed Interval (ticks price every 2.2s when running)
  useEffect(() => {
    if (!isMarketSimRunning) return;
    const timer = window.setInterval(() => {
      setSimulatedSharePrice((prev) => {
        const delta = (Math.random() - 0.45) * 3.2;
        const next = Math.round((prev + delta) * 100) / 100;
        return Math.min(450, Math.max(150, next));
      });
    }, 2200);
    return () => window.clearInterval(timer);
  }, [isMarketSimRunning]);

  // Monitor Simulated Share Price Against Active Target Alerts & Dispatch to In-App Inbox
  useEffect(() => {
    const newlyTriggered = priceAlerts.filter(
      (alert) =>
        alert.status === 'active' &&
        ((alert.direction === 'above' && simulatedSharePrice >= alert.targetPrice) ||
          (alert.direction === 'below' && simulatedSharePrice <= alert.targetPrice))
    );

    if (newlyTriggered.length === 0) return;

    const triggeredIds = new Set(newlyTriggered.map((a) => a.id));
    const nowIso = new Date().toISOString();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setPriceAlerts((prev) =>
      prev.map((a) =>
        triggeredIds.has(a.id)
          ? {
              ...a,
              status: 'triggered',
              triggeredAt: nowIso,
              triggeredPrice: simulatedSharePrice,
            }
          : a
      )
    );

    const alertNotifications: InAppInboxMessage[] = newlyTriggered.map((alert) => ({
      id: `msg-price-alert-${alert.id}-${Date.now()}`,
      sender: 'concierge',
      senderName: 'TSLA Market Desk · Automated Alert',
      subject: `TSLA Target Price Reached: $${simulatedSharePrice.toFixed(2)} (${
        alert.direction === 'above' ? 'Above' : 'Below'
      } $${alert.targetPrice.toFixed(2)})`,
      body: `Automated Market Threshold Notification:\n\nSimulated NASDAQ: TSLA share price has reached $${simulatedSharePrice.toFixed(
        2
      )} USD, crossing your ${
        alert.direction === 'above' ? 'upside target' : 'downside entry'
      } alert set at $${alert.targetPrice.toFixed(2)} USD.\n\nAlert ID: ${alert.id}\nTriggered At: ${new Date().toLocaleString()}${
        alert.note ? `\nNote: ${alert.note}` : ''
      }\n\nYou can return to the Tesla Direct Equity Desk to acquire shares at this market price or reply directly here to coordinate an institutional block allocation.`,
      category: 'price_alert',
      read: false,
      timestamp: nowIso,
      timeStr: timeNow,
      replies: [],
    }));

    setInboxMessages((prev) => [...alertNotifications, ...prev]);
  }, [simulatedSharePrice, priceAlerts]);

  const handleCreatePriceAlert = (
    targetPrice: number,
    direction: 'above' | 'below',
    note?: string
  ) => {
    const newAlert: SharePriceAlert = {
      id: `ALERT-${Date.now().toString().slice(-5)}`,
      targetPrice: Math.round(targetPrice * 100) / 100,
      direction,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'active',
      note: note?.trim() || undefined,
    };
    setPriceAlerts((prev) => [newAlert, ...prev]);
  };

  const handleDeletePriceAlert = (alertId: string) => {
    setPriceAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  // Persist BTC Investments & BTC Alerts safely
  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.BTC_INVESTMENTS, btcInvestments);
  }, [btcInvestments]);

  useEffect(() => {
    safeWriteStorage(STORAGE_KEYS.BTC_PRICE_ALERTS, btcPriceAlerts);
  }, [btcPriceAlerts]);

  // Simulated Live Bitcoin Feed Interval (ticks every 2.6s when enabled)
  useEffect(() => {
    if (!isBtcSimRunning) return;
    const timer = window.setInterval(() => {
      setSimulatedBtcPrice((prev) => {
        const delta = (Math.random() - 0.48) * 280;
        const next = roundUsd(prev + delta);
        return Math.min(250000, Math.max(25000, next));
      });
    }, 2600);
    return () => window.clearInterval(timer);
  }, [isBtcSimRunning]);

  // Monitor Simulated BTC Price Against Active Target Alerts
  useEffect(() => {
    const newlyTriggered = btcPriceAlerts.filter(
      (alert) =>
        alert.status === 'active' &&
        ((alert.direction === 'above' && simulatedBtcPrice >= alert.targetPrice) ||
          (alert.direction === 'below' && simulatedBtcPrice <= alert.targetPrice))
    );

    if (newlyTriggered.length === 0) return;

    const triggeredIds = new Set(newlyTriggered.map((a) => a.id));
    const nowIso = new Date().toISOString();
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setBtcPriceAlerts((prev) =>
      prev.map((a) =>
        triggeredIds.has(a.id)
          ? {
              ...a,
              status: 'triggered',
              triggeredAt: nowIso,
              triggeredPrice: simulatedBtcPrice,
            }
          : a
      )
    );

    const notifications: InAppInboxMessage[] = newlyTriggered.map((alert) => ({
      id: `msg-btc-alert-${alert.id}-${Date.now()}`,
      sender: 'concierge',
      senderName: 'BTC Market Desk · Automated Alert',
      subject: `BTC Target Reached: $${formatUsd(simulatedBtcPrice)} (${
        alert.direction === 'above' ? 'Above' : 'Below'
      } $${formatUsd(alert.targetPrice)})`,
      body: `Elon Musk Cryptocurrency Market Alert:\n\nBTC / USDT has reached $${formatUsd(
        simulatedBtcPrice
      )} USD, crossing your ${
        alert.direction === 'above' ? 'upside target' : 'downside entry'
      } alert at $${formatUsd(alert.targetPrice)} USD.\n\nAlert ID: ${alert.id}${
        alert.note ? `\nNote: ${alert.note}` : ''
      }`,
      category: 'price_alert',
      read: false,
      timestamp: nowIso,
      timeStr: timeNow,
      replies: [],
    }));

    setInboxMessages((prev) => [...notifications, ...prev]);
  }, [simulatedBtcPrice, btcPriceAlerts]);

  const handleCreateBtcPriceAlert = (
    targetPrice: number,
    direction: 'above' | 'below',
    note?: string
  ) => {
    const newAlert: BtcPriceAlert = {
      id: `BTC-ALRT-${Date.now().toString().slice(-5)}`,
      targetPrice: roundUsd(targetPrice),
      direction,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'active',
      note: note?.trim() || undefined,
    };
    setBtcPriceAlerts((prev) => [newAlert, ...prev]);
  };

  const handleDeleteBtcPriceAlert = (alertId: string) => {
    setBtcPriceAlerts((prev) => prev.filter((a) => a.id !== alertId));
  };

  // Combined fleet of standard models + admin custom added car listings
  const allVehicles = [...TESLA_VEHICLES, ...customCars];

  // Gallery handlers
  const handleSaveCaption = (updatedItem: GalleryImageData) => {
    setGallery((prev) =>
      prev.map((item) => (item.id === updatedItem.id ? updatedItem : item))
    );
  };

  const handleAddPhoto = (newPhoto: GalleryImageData) => {
    setGallery((prev) => [newPhoto, ...prev]);
  };

  const handleResetGallery = () => {
    setGallery(INITIAL_GALLERY);
    try {
      localStorage.removeItem(STORAGE_KEYS.GALLERY);
    } catch {}
  };

  // Feature / Page navigation handlers (displays one tapped feature cleanly at a time)
  const navigateToPage = (page: PageId) => {
    const oldIndex = PAGES_CONFIG.findIndex((p) => p.id === activePage);
    const newIndex = PAGES_CONFIG.findIndex((p) => p.id === page);
    if (newIndex !== -1 && oldIndex !== -1 && newIndex !== oldIndex) {
      setSlideDirection(newIndex > oldIndex ? 'forward' : 'backward');
    }
    setActivePage(page);
    setActiveFeature(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectFeature = (feature: FeatureKey) => {
    if (feature === 'hub' || feature === 'socials') {
      setActiveFeature(feature);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    handleSelectPage(feature);
  };

  const handleSelectPage = (page: PageId) => {
    if (page !== 'executive' && page !== 'christmas-gifts' && !memberUser) {
      const targetMeta = PAGES_CONFIG.find((p) => p.id === page);
      requireMemberSignup(
        `Sign up for a free member account to unlock ${targetMeta?.name || 'this section'} and full platform features.`,
        () => navigateToPage(page)
      );
      return;
    }
    navigateToPage(page);
  };

  const handlePrimaryAction = (pageId: PageId) => {
    switch (pageId) {
      case 'christmas-gifts':
        window.scrollTo({ top: 0, behavior: 'smooth' });
        break;
      case 'executive':
        handleOpenRsvp('christmas-fan-card');
        break;
      case 'enterprises':
        handleSelectPage('flying-roadster');
        break;
      case 'flying-roadster':
        handlePreOrderFlyingRoadster();
        break;
      case 'showroom':
        if (TESLA_VEHICLES.length > 0) {
          requireMemberSignup(
            'Sign up for a free member account to configure and order Tesla vehicles.',
            () => setOrderingVehicle(TESLA_VEHICLES[0])
          );
        }
        break;
      case 'shares':
        requireMemberSignup(
          'Sign up for a free member account to access the TSLA Direct Equity Desk.',
          () => {
            setShareModalInitialQty(25);
            setIsShareModalOpen(true);
          }
        );
        break;
      case 'gallery':
        requireMemberSignup(
          'Sign up for a free member account to view the full archival gallery.',
          () => {
            if (gallery.length > 0) {
              setLightboxIndex(0);
            }
          }
        );
        break;
    }
  };

  // Keyboard shortcut listener for fast chapter jumping (1-6, Arrow keys, and Escape to return to hub)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.key === 'Escape' && activeFeature !== 'hub') {
        setActiveFeature('hub');
        return;
      }

      const keyNum = parseInt(e.key, 10);
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= PAGES_CONFIG.length) {
        e.preventDefault();
        const targetPage = PAGES_CONFIG[keyNum - 1];
        if (targetPage) {
          handleSelectPage(targetPage.id);
        }
      }

      if (activeFeature !== 'hub' && activeFeature !== 'socials') {
        if (e.key === 'ArrowRight') {
          const currentIndex = PAGES_CONFIG.findIndex((p) => p.id === activePage);
          if (currentIndex < PAGES_CONFIG.length - 1) {
            e.preventDefault();
            handleSelectPage(PAGES_CONFIG[currentIndex + 1].id);
          }
        } else if (e.key === 'ArrowLeft') {
          const currentIndex = PAGES_CONFIG.findIndex((p) => p.id === activePage);
          if (currentIndex > 0) {
            e.preventDefault();
            handleSelectPage(PAGES_CONFIG[currentIndex - 1].id);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePage, activeFeature, memberUser]);

  const logReferralConversion = (params: {
    orderId: string;
    orderType: 'vehicle' | 'shares' | 'vip' | 'merch' | 'bitcoin';
    itemTitle: string;
    buyerName: string;
    referrerCode: string;
    orderAmount: number;
    pct?: number;
    earned?: number;
  }) => {
    const normalizedCode = params.referrerCode.trim().toUpperCase();
    if (!normalizedCode) return;
    const pct = params.pct ?? commissionPercent;
    const earned =
      params.earned ?? Math.round(params.orderAmount * (pct / 100) * 100) / 100;
    const now = new Date();
    const conv: ReferralConversion = {
      id: `REF-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`,
      orderId: params.orderId,
      orderType: params.orderType,
      itemTitle: params.itemTitle,
      buyerName: params.buyerName,
      referrerCode: normalizedCode,
      orderAmount: params.orderAmount,
      commissionPercent: pct,
      commissionEarned: earned,
      status: 'pending_admin_approval',
      createdAt: now.toISOString(),
      dateStr: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    setReferralConversions((prev) => [conv, ...prev]);
    setAppliedReferralCode(normalizedCode);
  };

  const dispatchInboxMessageWithVisitorLocation = (msg: InAppInboxMessage) => {
    const cached = getCachedVisitorLocation();
    const initialBody = cached ? appendVisitorLocation(msg.body, cached) : msg.body;
    setInboxMessages((prev) => [{ ...msg, body: initialBody }, ...prev]);

    void resolveVisitorLocationString().then((loc) => {
      setInboxMessages((prev) =>
        prev.map((m) =>
          m.id === msg.id ? { ...m, body: appendVisitorLocation(m.body, loc) } : m
        )
      );
    });
  };

  // Order handlers with auto-dispatch to in-app messaging inbox
  const handleOrderCompleted = (newOrder: TeslaOrder) => {
    setOrders((prev) => [newOrder, ...prev]);

    const isMerch = newOrder.itemCategory === 'merch';

    if (newOrder.referralCodeUsed) {
      logReferralConversion({
        orderId: newOrder.orderId,
        orderType: isMerch ? 'merch' : 'vehicle',
        itemTitle: newOrder.vehicleName,
        buyerName: newOrder.customerName,
        referrerCode: newOrder.referralCodeUsed,
        orderAmount: newOrder.totalPrice,
        pct: newOrder.referralCommissionPercent,
        earned: newOrder.referralCommissionAmount,
      });
    }

    // Dispatch in-app message notifying visitor that payment is directed to admin for approval
    const orderNoticeMsg: InAppInboxMessage = {
      id: `msg-order-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table',
      subject: `Order #${newOrder.orderId}: Sent to Official Management Table for Verification`,
      body: isMerch
        ? `Your official merchandise order for ${newOrder.vehicleName} (Size: ${newOrder.merchSize || 'Standard'} · Qty: ${newOrder.merchQuantity || 1}) totaling $${newOrder.amountPaidToday.toLocaleString()} (${(newOrder.paymentMethod || 'wire').toUpperCase()}) has been received.\n\nQuality Tier: ${newOrder.merchQualityTier || 'Selected Grade'}\nPayment Status: PENDING OFFICIAL MANAGEMENT TABLE VERIFICATION\nPayment Reference: ${newOrder.paymentReference || 'N/A'}\nSKU Reference: ${newOrder.reservationVin}${newOrder.referralCodeUsed ? `\nReferral Code Applied: ${newOrder.referralCodeUsed} (${newOrder.referralCommissionPercent ?? commissionPercent}% · $${(newOrder.referralCommissionAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} referrer reward queued)` : ''}\n\nYour request has been sent to the Elon Musk Official Management Table for account provisioning and settlement verification. You will receive an instant in-app update here once approved.`
        : `Your reservation for ${newOrder.vehicleName} with deposit of $${newOrder.amountPaidToday.toLocaleString()} (${(newOrder.paymentMethod || 'wire').toUpperCase()}) has been received.\n\nPayment Status: PENDING OFFICIAL MANAGEMENT TABLE VERIFICATION\nPayment Reference: ${newOrder.paymentReference || 'N/A'}\nReservation VIN: ${newOrder.reservationVin}${newOrder.referralCodeUsed ? `\nReferral Code Applied: ${newOrder.referralCodeUsed} (${newOrder.referralCommissionPercent ?? commissionPercent}% · $${(newOrder.referralCommissionAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} referrer reward queued)` : ''}\n\nYour request has been sent to the Elon Musk Official Management Table for account provisioning and settlement verification. You will receive an instant in-app update here once approved. You can reply directly in this thread for any questions.`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(orderNoticeMsg);
  };

  const handleCancelOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.orderId !== orderId));
  };

  const handleClaimChristmasGift = (claim: ChristmasGiftClaim) => {
    setClaimedGifts((prev) => [claim, ...prev]);

    const giftNoticeMsg: InAppInboxMessage = {
      id: `msg-gift-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Holiday Gift Desk',
      subject: `Christmas Gift Claimed: ${claim.giftTitle} (${claim.voucherCode})`,
      body: `Congratulations ${claim.recipientName}! Your Christmas Fan Gift reservation has been recorded.\n\nGift Awarded: ${claim.giftTitle}\nEstimated Retail Value: $${formatUsd(
        claim.estimatedValueUsd,
        false
      )} USD ($0.00 Fan Cost)\nClaim Method: Mystery Spin & Win Wheel\nVoucher Code: ${claim.voucherCode}\nRecipient Email: ${claim.recipientEmail}\nShipping Address: ${claim.shippingAddress}${
        claim.sizeOrPreference ? `\nSize / Preference: ${claim.sizeOrPreference}` : ''
      }${claim.holidayNote ? `\nHoliday Note: ${claim.holidayNote}` : ''}\nStatus: CONFIRMED IN HOLIDAY DISPATCH QUEUE`,
      category: 'general',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(giftNoticeMsg);
  };

  const handleSpendCoinsForSpin = (coinCost: number): boolean => {
    if (freeSpinsRemaining > 0) {
      setFreeSpinsRemaining((prev) => Math.max(0, prev - 1));
      return true;
    }
    if (spinCoinBalance < coinCost) return false;
    setSpinCoinBalance((prev) => Math.max(0, prev - coinCost));
    return true;
  };

  const handleSubmitSpinCoinRecharge = (req: SpinCoinRechargeRequest) => {
    setSpinCoinRecharges((prev) => [req, ...prev]);

    const methodDetails =
      req.fundingMethod === 'site_wallet'
        ? `Official Wallet (${req.walletName || req.walletSymbol})\nWallet Source: Elon Musk Official Management Table\nTransaction ID: ${req.walletTxReference}`
        : `Gift Card (${req.giftCardType} · ${
            req.giftCardFormat === 'ecode' ? 'e-Code' : 'Physical Card'
          })\nCard Face Value: $${req.giftCardFaceValue || req.amountUsd} USD${
            req.giftCardCodeLast4 ? `\nCard Code Ends In: ${req.giftCardCodeLast4}` : ''
          }${
            req.giftCardPhotos?.length
              ? `\nUploaded Card Photos: ${req.giftCardPhotos.length}`
              : ''
          }`;

    const coinMsg: InAppInboxMessage = {
      id: `msg-coin-req-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · Spin Coin Desk',
      recipientEmail: req.fanEmail,
      subject: `Spin Coin Recharge Submitted (${req.requestId}): ${req.totalCoins} Coins ($${req.amountUsd})`,
      body: `Thank you, ${req.fanName}. Your Spin Coin purchase request has been sent to the Official Management Table for verification.\n\nPayment Amount: $${formatUsd(
        req.amountUsd,
        false
      )} USD\nBase Coins: ${req.baseCoins} Coins\nBonus Coins (${req.bonusPercent}%): +${
        req.bonusCoins
      } Coins\nTotal Spin Coins Queued: ${req.totalCoins} Coins (${
        req.spinsUnlocked
      } Wheel Spins)\n\nFunding Method:\n${methodDetails}\n\nStatus: PENDING OFFICIAL VERIFICATION\nYour Spin Coins will be credited automatically once approved.`,
      category: 'payment_approval',
      read: false,
      timestamp: req.submittedAt,
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(coinMsg);
  };

  const handleApproveSpinCoinRecharge = (requestId: string, notes?: string) => {
    const target = spinCoinRecharges.find((r) => r.requestId === requestId);
    if (!target) return;

    const wasAlreadyApproved = target.status === 'approved';
    const nowIso = new Date().toISOString();

    setSpinCoinRecharges((prev) =>
      prev.map((r) =>
        r.requestId === requestId
          ? {
              ...r,
              status: 'approved',
              approvedAt: nowIso,
              approvalNotes:
                notes?.trim() ||
                'Site Wallet / Gift Card payment verified and Spin Coins credited.',
            }
          : r
      )
    );

    if (!wasAlreadyApproved) {
      setSpinCoinBalance((prev) => prev + target.totalCoins);
    }

    const apprMsg: InAppInboxMessage = {
      id: `msg-coin-appr-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Spin Coin Desk',
      recipientEmail: target.fanEmail,
      subject: `Spin Coins Credited! +${target.totalCoins} Coins (${target.requestId})`,
      body: `Official Confirmation: Your $${formatUsd(
        target.amountUsd,
        false
      )} USD Spin Coin recharge (${target.requestId}) has been VERIFIED and APPROVED.\n\nCredited to Balance: +${
        target.totalCoins
      } Spin Coins (${target.spinsUnlocked} Wheel Spins)\n${
        notes?.trim() ? `Management Note: ${notes.trim()}\n` : ''
      }\nReturn to the Christmas Fan Gift Wheel anytime to spin!`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [apprMsg, ...prev]);
  };

  const handleRejectSpinCoinRecharge = (requestId: string, reason?: string) => {
    const target = spinCoinRecharges.find((r) => r.requestId === requestId);
    if (!target) return;

    setSpinCoinRecharges((prev) =>
      prev.map((r) =>
        r.requestId === requestId
          ? {
              ...r,
              status: 'rejected',
              approvalNotes:
                reason?.trim() || 'Wallet TXID or Gift Card verification requires attention.',
            }
          : r
      )
    );

    const rejMsg: InAppInboxMessage = {
      id: `msg-coin-rej-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Spin Coin Desk',
      recipientEmail: target.fanEmail,
      subject: `Spin Coin Payment Verification Needed (${target.requestId})`,
      body: `We could not verify your $${formatUsd(
        target.amountUsd,
        false
      )} USD Spin Coin payment (${target.requestId}).\n\nReason: ${
        reason?.trim() || 'Transaction ID or Gift Card photo could not be confirmed.'
      }\n\nPlease reply right here in your inbox with an updated confirmation or clearer card photo.`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejMsg, ...prev]);
  };

  // Payment approval actions directed to admin
  const handleApprovePayment = (orderId: string, notes?: string) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const isMerch = targetOrder.itemCategory === 'merch';
    const now = new Date();
    const dateStr = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              paymentStatus: 'approved',
              status: isMerch ? 'Payment Approved & Preparing Dispatch' : 'Payment Approved & VIN Allocated',
              approvedAt: now.toISOString(),
              approvalNotes: notes || 'Verified and approved by Elon Musk Official Management Table.',
              trackingHistory: [
                ...(o.trackingHistory || []),
                {
                  id: `trk-approve-${now.getTime()}`,
                  stage: isMerch ? 'Fulfillment' : 'Assembly',
                  title: isMerch ? 'Payment Approved & Confirmed' : 'Payment Approved & VIN Allocated',
                  details:
                    notes ||
                    (isMerch
                      ? `Settlement verified ($${o.amountPaidToday.toLocaleString()}) for SKU ${o.reservationVin}. Prepared for quality inspection & courier dispatch.`
                      : `Settlement verified ($${o.amountPaidToday.toLocaleString()}) and VIN ${o.reservationVin} scheduled into Gigafactory Assembly.`),
                  location: 'Elon Musk Official Management Table & Treasury',
                  timestamp: now.toISOString(),
                  dateStr,
                  statusType: 'approved',
                },
              ],
            }
          : o
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === orderId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'approved', approvedAt: now.toISOString() }
          : c
      )
    );

    // Auto-dispatch approval message directly to visitor's in-app inbox
    const approvalMsg: InAppInboxMessage = {
      id: `msg-approval-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table',
      subject: isMerch
        ? `Payment Approved: ${targetOrder.vehicleName} (SKU ${targetOrder.reservationVin})`
        : `Payment Approved: ${targetOrder.vehicleName} (VIN ${targetOrder.reservationVin})`,
      body: isMerch
        ? `Your payment of $${targetOrder.amountPaidToday.toLocaleString()} for ${targetOrder.vehicleName} (Size: ${targetOrder.merchSize || 'Standard'} · Qty: ${targetOrder.merchQuantity || 1}) has been verified and APPROVED by the Elon Musk Official Management Table.\n\nSKU Reference: ${targetOrder.reservationVin}\nDelivery Destination: ${targetOrder.deliveryAddress || targetOrder.city || 'Courier Shipping'}\nEstimated Delivery: ${targetOrder.estimatedDelivery}${notes ? `\n\nManagement Notes: ${notes}` : ''}\n\nYou can reply directly in this thread for any questions.`
        : `Your payment of $${targetOrder.amountPaidToday.toLocaleString()} for the ${targetOrder.vehicleName} has been verified and APPROVED by the Elon Musk Official Management Table.\n\nChassis VIN ${targetOrder.reservationVin} is now permanently secured in our Gigafactory priority production schedule.\n\nDelivery Destination: ${targetOrder.deliveryAddress || targetOrder.city || 'Tesla Delivery Center'}\nEstimated Delivery: ${targetOrder.estimatedDelivery}${notes ? `\n\nManagement Allocation Notes: ${notes}` : ''}\n\nYou can reply directly in this thread for any questions.`,
      category: 'payment_approval',
      read: false,
      timestamp: now.toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [approvalMsg, ...prev]);
  };

  const handleRejectPayment = (orderId: string, reason?: string) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const now = new Date();
    const dateStr = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              paymentStatus: 'rejected',
              status: 'Payment Verification Needed',
              approvalNotes: reason || 'Transfer reference could not be matched.',
              trackingHistory: [
                ...(o.trackingHistory || []),
                {
                  id: `trk-reject-${now.getTime()}`,
                  stage: 'Production',
                  title: 'Payment Verification Hold',
                  details: reason || 'Transfer reference could not be matched. Awaiting buyer confirmation.',
                  location: 'Elon Musk Official Management Table · Treasury',
                  timestamp: now.toISOString(),
                  dateStr,
                  statusType: 'rejected',
                },
              ],
            }
          : o
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === orderId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'rejected' }
          : c
      )
    );

    const rejectMsg: InAppInboxMessage = {
      id: `msg-reject-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Tesla Central Treasury Desk',
      subject: `Payment Verification Required: Order ${targetOrder.orderId}`,
      body: `We could not verify the transfer for ${targetOrder.vehicleName} (${targetOrder.paymentReference}).\n\nReason: ${reason || 'Bank reference mismatch or missing gateway signature'}.\n\nPlease reply directly in this thread with your transaction receipt or wire confirmation code so we can re-verify and confirm your build slot.`,
      category: 'payment_approval',
      read: false,
      timestamp: now.toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejectMsg, ...prev]);
  };

  const handleUpdateOrderStatus = (orderId: string, nextStatus: TeslaOrder['status']) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const now = new Date();
    const dateStr = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
    const deliveryDateStr = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
    const isFinalDelivery = nextStatus === 'Delivered' || nextStatus === 'Ready for Delivery';

    const stageFacilityMap: Record<string, { stage: string; location: string; details: string }> = {
      'Production Scheduled': {
        stage: 'Production',
        location: 'Gigafactory Texas · Chassis & Casting',
        details: `Chassis VIN ${targetOrder.reservationVin} locked into stamping press build sequence.`,
      },
      'Factory Assembly': {
        stage: 'Assembly',
        location: 'General Assembly Line · Automated Robotics',
        details: `Powertrain, battery pack, ${targetOrder.selectedColor.name} paint finish, and ${targetOrder.selectedInterior.name} cabin installed.`,
      },
      'Quality Inspection': {
        stage: 'Quality Check',
        location: 'Gigafactory Quality & Dyno Bay',
        details: 'High-voltage isolation, panel gap audit, ADAS camera calibration, and rolling dyno passed.',
      },
      'In Transit': {
        stage: 'In Transit',
        location: `En Route · ${targetOrder.deliveryAddress || targetOrder.city || 'Regional Hub'}`,
        details: `Vehicle loaded onto insured enclosed carrier bound for ${targetOrder.city || 'Tesla Delivery Center'}.`,
      },
      'Ready for Delivery': {
        stage: 'Delivery',
        location: `${targetOrder.deliveryAddress || targetOrder.city || 'Tesla Delivery Center'}`,
        details: `Final detailing completed and vehicle staged in Delivery Bay for ${targetOrder.customerName}.`,
      },
      Delivered: {
        stage: 'Delivery',
        location: `${targetOrder.deliveryAddress || targetOrder.city || 'Tesla Delivery Center'}`,
        details: `Final handover completed to ${targetOrder.customerName}. Digital keys activated and ownership record finalized.`,
      },
    };

    const meta = stageFacilityMap[nextStatus] || {
      stage: nextStatus,
      location: 'Tesla Logistics Network',
      details: `Order status transitioned to ${nextStatus}.`,
    };

    setOrders((prev) =>
      prev.map((o) =>
        o.orderId === orderId
          ? {
              ...o,
              status: nextStatus,
              ...(isFinalDelivery
                ? {
                    deliveredAt: now.toISOString(),
                    deliveryDate: deliveryDateStr,
                  }
                : {}),
              trackingHistory: [
                ...(o.trackingHistory || []),
                {
                  id: `trk-stage-${now.getTime()}`,
                  stage: meta.stage,
                  title: isFinalDelivery ? 'Final Delivery Completed' : `Stage Updated: ${nextStatus}`,
                  details: meta.details,
                  location: meta.location,
                  timestamp: now.toISOString(),
                  dateStr,
                  statusType: isFinalDelivery ? 'delivered' : 'stage_update',
                },
              ],
            }
          : o
      )
    );

    const statusMsg: InAppInboxMessage = {
      id: `msg-stage-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Tesla Gigafactory Build Telemetry',
      subject: `Build Update (${nextStatus}): ${targetOrder.vehicleName}`,
      body: `Order ${targetOrder.orderId} (VIN ${targetOrder.reservationVin}) has transitioned to: ${nextStatus}.\n\nDestination Hub: ${targetOrder.deliveryAddress || targetOrder.city || 'Tesla Delivery Center'}\nEstimated Window: ${targetOrder.estimatedDelivery}`,
      category: 'order_update',
      orderId,
      read: false,
      timestamp: now.toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [statusMsg, ...prev]);
  };

  const handleAttachTrackingUrl = (orderId: string, trackingUrl: string) => {
    const targetOrder = orders.find((o) => o.orderId === orderId);
    if (!targetOrder) return;

    const now = new Date();
    const dateStr = now.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    setOrders((prev) =>
      prev.map((o) => {
        if (o.orderId !== orderId) return o;
        const existingHistory =
          o.trackingHistory && o.trackingHistory.length > 0
            ? o.trackingHistory
            : [
                {
                  id: `trk-seed-${o.orderId}`,
                  stage: 'Production',
                  title: 'Reservation & Deposit Logged',
                  details: `${o.paymentType === 'full' ? 'Full settlement' : '20% advance deposit'} ($${o.amountPaidToday.toLocaleString()}) recorded for ${o.vehicleName}.`,
                  location: `${o.deliveryAddress || 'Tesla Delivery Hub'}, ${o.city || 'Austin, TX'}`,
                  timestamp: now.toISOString(),
                  dateStr: o.orderDate,
                  statusType: 'submitted' as const,
                },
              ];

        return {
          ...o,
          externalTrackingUrl: trackingUrl,
          trackingHistory: [
            ...existingHistory,
            {
              id: `trk-ext-${now.getTime()}`,
              stage: o.status || 'Logistics Dispatch',
              title: 'External Shipment Tracking Link Attached',
              details: `Live external logistics tracking portal registered by Elon Musk Official Management Table for ${o.vehicleName} (VIN ${o.reservationVin}).`,
              location: o.deliveryAddress || o.city || 'Tesla Logistics Dispatch Network',
              timestamp: now.toISOString(),
              dateStr,
              statusType: 'stage_update',
              externalTrackingUrl: trackingUrl,
            },
          ],
        };
      })
    );

    const trackingMsg: InAppInboxMessage = {
      id: `msg-ext-trk-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Logistics',
      subject: `Live Tracking Link Added: ${targetOrder.vehicleName} (${targetOrder.orderId})`,
      body: `An external shipment tracking URL has been attached to your ${targetOrder.vehicleName} reservation (VIN ${targetOrder.reservationVin}).\n\nTracking URL: ${trackingUrl}\n\nOpen "Orders -> Tracking History" anytime to launch your live carrier tracking portal.`,
      category: 'order_update',
      orderId,
      read: false,
      timestamp: now.toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [trackingMsg, ...prev]);
  };

  // TSLA Share Allocation handlers with auto-dispatch to in-app inbox
  const handleShareOrderCompleted = (newShareOrder: TeslaShareOrder) => {
    setShareOrders((prev) => [newShareOrder, ...prev]);

    if (newShareOrder.referralCodeUsed) {
      logReferralConversion({
        orderId: newShareOrder.orderId,
        orderType: 'shares',
        itemTitle: `${newShareOrder.shareQuantity} TSLA Shares`,
        buyerName: newShareOrder.investorName,
        referrerCode: newShareOrder.referralCodeUsed,
        orderAmount: newShareOrder.totalInvestment,
        pct: newShareOrder.referralCommissionPercent,
        earned: newShareOrder.referralCommissionAmount,
      });
    }

    // Dispatch in-app message notifying visitor that share payment is directed to admin for approval
    const shareNoticeMsg: InAppInboxMessage = {
      id: `msg-share-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table',
      subject: `TSLA Allocation #${newShareOrder.orderId}: Sent to Official Management Table`,
      body: `Your allocation request for ${newShareOrder.shareQuantity} common shares of Tesla, Inc. (${newShareOrder.custodyType === 'drs_computershare' ? 'DRS Computershare' : newShareOrder.custodyType === 'dtc_broker' ? 'DTC Broker' : 'Vault Physical'}) totaling $${newShareOrder.totalInvestment.toLocaleString()} USD has been received.\n\nProvisional Certificate No: ${newShareOrder.certificateNumber}\nPayment Method: ${newShareOrder.paymentMethod.toUpperCase()}\nPayment Status: PENDING OFFICIAL MANAGEMENT TABLE VERIFICATION\nCUSIP: 88160R101${newShareOrder.referralCodeUsed ? `\nReferral Code Applied: ${newShareOrder.referralCodeUsed} (${newShareOrder.referralCommissionPercent ?? commissionPercent}% · $${(newShareOrder.referralCommissionAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} referrer reward queued)` : ''}\n\nYour request has been sent to the Elon Musk Official Management Table for account provisioning, settlement verification, and Delaware corporate ledger book-entry registration. You will receive an instant approval dispatch and final certificate here once verified. You can reply directly in this thread for any questions.`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(shareNoticeMsg);
  };

  const handleApproveShareOrder = (orderId: string, notes?: string) => {
    const targetOrder = shareOrders.find((s) => s.orderId === orderId);
    if (!targetOrder) return;

    const nowIso = new Date().toISOString();
    setShareOrders((prev) =>
      prev.map((s) =>
        s.orderId === orderId
          ? {
              ...s,
              paymentStatus: 'approved',
              approvedAt: nowIso,
              approvalNotes: notes || 'Verified and approved by Elon Musk Official Management Table.',
            }
          : s
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === orderId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'approved', approvedAt: nowIso }
          : c
      )
    );

    // Auto-dispatch approval message directly to visitor's in-app inbox
    const approvalMsg: InAppInboxMessage = {
      id: `msg-share-appr-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · Transfer Agent',
      subject: `TSLA Share Allocation APPROVED: Certificate #${targetOrder.certificateNumber}`,
      body: `Official Notice: Your purchase of ${targetOrder.shareQuantity} shares of Tesla, Inc. Common Stock ($${targetOrder.totalInvestment.toLocaleString()} USD) has been verified and APPROVED by the Elon Musk Official Management Table.\n\nCertificate No: ${targetOrder.certificateNumber}\nBeneficial Registered Owner: ${targetOrder.investorName}\nDepository: ${targetOrder.custodyType === 'drs_computershare' ? 'Direct Registration System (Computershare Trust Company N.A.)' : targetOrder.custodyType === 'dtc_broker' ? 'DTC Participant Electronic Transfer' : 'State of Delaware Archival Physical Certificate'}\nState of Delaware Charter: 3649528 · CUSIP: 88160R101${notes ? `\n\nManagement Allocation Notes: ${notes}` : ''}\n\nYour official certificate is confirmed. You can view or print your Delaware stock certificate anytime, or reply directly in this thread with any questions.`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [approvalMsg, ...prev]);
  };

  const handleRejectShareOrder = (orderId: string, reason?: string) => {
    const targetOrder = shareOrders.find((s) => s.orderId === orderId);
    if (!targetOrder) return;

    setShareOrders((prev) =>
      prev.map((s) =>
        s.orderId === orderId
          ? {
              ...s,
              paymentStatus: 'rejected',
              approvalNotes: reason || 'Wire/ACH transfer reference could not be matched.',
            }
          : s
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === orderId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'rejected' }
          : c
      )
    );

    const rejectMsg: InAppInboxMessage = {
      id: `msg-share-rej-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Tesla Treasury Transfer Agent Desk',
      subject: `Settlement Verification Required: TSLA Order #${targetOrder.orderId}`,
      body: `We could not verify the settlement wire for ${targetOrder.shareQuantity} TSLA shares (Cert #${targetOrder.certificateNumber}).\n\nReason: ${reason || 'Bank transfer reference mismatch or missing incoming Fedwire credit'}.\n\nPlease reply directly in this thread with your bank wire confirmation code (IMAD/OMAD) so our treasury desk can assist.`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejectMsg, ...prev]);
  };

  // Bitcoin Investment Handlers (Mistake-Proof Wallet Balance Guard + Geolocation Inbox Receipts)
  const handleCreateBtcInvestment = (record: BitcoinInvestmentRecord): boolean => {
    if (!Number.isFinite(record.amountUsd) || record.amountUsd < 50) return false;

    if (record.paymentMethod === 'member_wallet') {
      const emailKey = (memberUser?.email || record.investorEmail).trim().toLowerCase();
      const walletStats = computeMemberWalletStats(
        emailKey,
        walletLoadRequests,
        memberWalletBalances
      );
      if (!memberUser || walletStats.approvedBalanceUsd < record.amountUsd) {
        return false;
      }
      setMemberWalletBalances((prev) => ({
        ...prev,
        [emailKey]: Math.max(0, roundUsd((prev[emailKey] ?? 0) - record.amountUsd)),
      }));
    }

    setBtcInvestments((prev) => [record, ...prev]);

    const assetSymbol = (record.coinSymbol || 'BTC').toUpperCase();
    const assetName = record.coinName || 'Elon Musk Cryptocurrency';
    const qtyLabel =
      assetSymbol === 'BTC'
        ? `${formatBtc(record.btcQuantity)} BTC`
        : `${record.btcQuantity.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${assetSymbol}`;

    if (record.referralCodeUsed) {
      logReferralConversion({
        orderId: record.investmentId,
        orderType: 'bitcoin',
        itemTitle: `${qtyLabel} (${record.planType.toUpperCase()})`,
        buyerName: record.investorName,
        referrerCode: record.referralCodeUsed,
        orderAmount: record.amountUsd,
        pct: record.referralCommissionPercent,
        earned: record.referralCommissionAmount,
      });
    }

    const coinInterestPct = record.coinInterestRatePercent ?? 25;
    const coinInterestUsd = record.coinInterestReturnUsd ?? roundUsd(record.amountUsd * (coinInterestPct / 100));
    const monthlyInterestUsd =
      record.monthlyInterestReturnUsd ??
      (record.planType === 'dca' && record.dcaFrequency === 'monthly' ? 50 : 0);
    const projectedTotalUsd =
      record.projectedTotalReturnUsd ?? roundUsd(record.amountUsd + coinInterestUsd + monthlyInterestUsd);

    const txIdDisplay = record.transactionId || record.paymentReference;
    const btcNoticeMsg: InAppInboxMessage = {
      id: `msg-btc-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · Crypto Desk',
      subject: `${assetName} Order #${record.investmentId}: ${qtyLabel}`,
      body: `Your ${record.planType.toUpperCase()} (${record.orderMode.toUpperCase()}) ${assetName} allocation for ${qtyLabel} ($${formatUsd(
        record.amountUsd
      )} USD @ $${formatUsd(
        record.btcPriceAtOrder
      )}) has been logged cleanly.\n\nAsset: ${assetName} (${assetSymbol})\n${coinInterestPct}% Coin Interest Bonus: +$${formatUsd(
        coinInterestUsd
      )} USD${
        monthlyInterestUsd > 0
          ? `\nMonthly Investment Interest Return: +$${formatUsd(monthlyInterestUsd)} USD / month`
          : ''
      }\nProjected Return Value: $${formatUsd(
        projectedTotalUsd
      )} USD\nSettlement Method: ${record.paymentMethod
        .replace('_', ' ')
        .toUpperCase()}\nTransaction ID: ${txIdDisplay}\nStatus: PENDING OFFICIAL MANAGEMENT TABLE VERIFICATION`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(btcNoticeMsg);
    return true;
  };

  const handleApproveBtcInvestment = (investmentId: string, notes?: string) => {
    const target = btcInvestments.find((b) => b.investmentId === investmentId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    setBtcInvestments((prev) =>
      prev.map((b) =>
        b.investmentId === investmentId
          ? {
              ...b,
              status: 'approved',
              approvedAt: nowIso,
              approvalNotes: notes || 'Crypto settlement verified by Elon Musk Official Management Table.',
            }
          : b
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === investmentId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'approved', approvedAt: nowIso }
          : c
      )
    );

    const targetSymbol = (target.coinSymbol || 'BTC').toUpperCase();
    const targetName = target.coinName || 'Elon Musk Cryptocurrency';
    const targetQty =
      targetSymbol === 'BTC'
        ? `${formatBtc(target.btcQuantity)} BTC`
        : `${target.btcQuantity.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${targetSymbol}`;
    const targetTxId = target.transactionId || target.paymentReference;
    const coinInterestPct = target.coinInterestRatePercent ?? 25;
    const coinInterestUsd = target.coinInterestReturnUsd ?? roundUsd(target.amountUsd * (coinInterestPct / 100));
    const monthlyInterestUsd =
      target.monthlyInterestReturnUsd ??
      (target.planType === 'dca' && target.dcaFrequency === 'monthly' ? 50 : 0);

    const approvalMsg: InAppInboxMessage = {
      id: `msg-btc-appr-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Crypto Desk',
      subject: `${targetName} Allocation CONFIRMED: ${targetQty} (${target.investmentId})`,
      body: `Official Confirmation: Your ${target.planType.toUpperCase()} investment of ${targetQty} ($${formatUsd(
        target.amountUsd
      )} USD) has been verified and CREDITED by the Elon Musk Official Management Table.\n\n${coinInterestPct}% Coin Interest: +$${formatUsd(
        coinInterestUsd
      )} USD${
        monthlyInterestUsd > 0 ? `\nMonthly Interest Return: +$${formatUsd(monthlyInterestUsd)} USD / month` : ''
      }\nTransaction ID: ${targetTxId}${
        notes ? `\nManagement Note: ${notes}` : ''
      }`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [approvalMsg, ...prev]);
  };

  const handleRejectBtcInvestment = (investmentId: string, reason?: string) => {
    const target = btcInvestments.find((b) => b.investmentId === investmentId);
    if (!target) return;

    // Mistake-proof wallet refund if Member Wallet was debited on creation and not yet rejected
    if (target.paymentMethod === 'member_wallet' && target.status === 'pending_admin_approval') {
      const emailKey = target.investorEmail.trim().toLowerCase();
      setMemberWalletBalances((prev) => ({
        ...prev,
        [emailKey]: roundUsd((prev[emailKey] ?? 0) + target.amountUsd),
      }));
    }

    setBtcInvestments((prev) =>
      prev.map((b) =>
        b.investmentId === investmentId
          ? {
              ...b,
              status: 'rejected',
              approvalNotes: reason || 'Transaction verification hold.',
            }
          : b
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === investmentId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'rejected' }
          : c
      )
    );

    const targetName = target.coinName || 'Elon Musk Cryptocurrency';
    const targetTxId = target.transactionId || target.paymentReference;
    const rejMsg: InAppInboxMessage = {
      id: `msg-btc-rej-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Crypto Desk',
      subject: `${targetName} Allocation Hold: ${target.investmentId}`,
      body: `Your ${targetName} order (${target.investmentId}) has been placed on verification hold.\n\nTransaction ID: ${targetTxId}\nReason: ${
        reason || 'Awaiting blockchain TXID confirmation'
      }.${
        target.paymentMethod === 'member_wallet'
          ? `\n\n$${formatUsd(target.amountUsd)} USD has been safely restored to your Approved Member Wallet balance.`
          : ''
      }`,
      category: 'payment_approval',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejMsg, ...prev]);
  };

  // VIP Pass Request handlers (directed to Admin Portal for approval)
  const handleSubmitVipRequest = (newRequest: VipPassRequest) => {
    setVipRequests((prev) => [newRequest, ...prev]);

    if (newRequest.referralCodeUsed) {
      logReferralConversion({
        orderId: newRequest.ticketId,
        orderType: 'vip',
        itemTitle: newRequest.tierName,
        buyerName: newRequest.guestName,
        referrerCode: newRequest.referralCodeUsed,
        orderAmount: newRequest.price,
        pct: newRequest.referralCommissionPercent,
        earned: newRequest.referralCommissionAmount,
      });
    }

    const priceText = newRequest.originalPrice
      ? `$${newRequest.price.toLocaleString()} USD (Christmas Special Offer: reduced from $${newRequest.originalPrice.toLocaleString()})`
      : `$${newRequest.price.toLocaleString()} USD`;

    const vipNoticeMsg: InAppInboxMessage = {
      id: `msg-vip-req-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · VIP Protocol',
      subject: `VIP Pass Request #${newRequest.ticketId}: Sent to Official Management Table`,
      body: `Your request for ${newRequest.tierName} (${priceText}) has been submitted by ${newRequest.guestName} (${newRequest.email}).\n\nClearance Status: PENDING OFFICIAL MANAGEMENT TABLE VERIFICATION\nPreferred Date: ${newRequest.preferredDate}\nPass Reference: ${newRequest.ticketId}${newRequest.referralCodeUsed ? `\nReferral Code Applied: ${newRequest.referralCodeUsed} (${newRequest.referralCommissionPercent ?? commissionPercent}% · $${(newRequest.referralCommissionAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} referrer reward queued)` : ''}\n\nYour request has been sent to the Elon Musk Official Management Table for account provisioning, security clearance, and plaque issuance. You will receive an instant in-app dispatch here once approved.`,
      category: 'vip_concierge',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(vipNoticeMsg);
  };

  const handleApproveVipRequest = (ticketId: string, notes?: string) => {
    const targetReq = vipRequests.find((v) => v.ticketId === ticketId);
    if (!targetReq) return;

    const nowIso = new Date().toISOString();
    setVipRequests((prev) =>
      prev.map((v) =>
        v.ticketId === ticketId
          ? {
              ...v,
              status: 'approved',
              approvedAt: nowIso,
              approvalNotes: notes || 'Security clearance verified and approved by Elon Musk Official Management Table.',
            }
          : v
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === ticketId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'approved', approvedAt: nowIso }
          : c
      )
    );

    const approvalMsg: InAppInboxMessage = {
      id: `msg-vip-appr-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · VIP Protocol',
      subject: `VIP Pass APPROVED: ${targetReq.tierName} (${targetReq.ticketId})`,
      body: `Official Clearance Notice: Your request for the ${targetReq.tierName} ($${targetReq.price.toLocaleString()} USD) has been APPROVED by the Elon Musk Official Management Table.\n\nPass ID: ${targetReq.ticketId}\nIssued To: ${targetReq.guestName}\nScheduled Date: ${targetReq.preferredDate}${notes ? `\n\nManagement Clearance Notes: ${notes}` : ''}\n\nYour commemorative plaque and Starbase/Giga Texas arrival credentials are confirmed. Reply directly in this thread anytime.`,
      category: 'vip_concierge',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [approvalMsg, ...prev]);
  };

  const handleRejectVipRequest = (ticketId: string, reason?: string) => {
    const targetReq = vipRequests.find((v) => v.ticketId === ticketId);
    if (!targetReq) return;

    setVipRequests((prev) =>
      prev.map((v) =>
        v.ticketId === ticketId
          ? {
              ...v,
              status: 'rejected',
              approvalNotes: reason || 'Clearance details could not be verified.',
            }
          : v
      )
    );

    setReferralConversions((prev) =>
      prev.map((c) =>
        c.orderId === ticketId && c.status === 'pending_admin_approval'
          ? { ...c, status: 'rejected' }
          : c
      )
    );

    const rejectMsg: InAppInboxMessage = {
      id: `msg-vip-rej-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · VIP Protocol',
      subject: `VIP Clearance Update: Pass ${targetReq.ticketId}`,
      body: `We could not complete clearance for your ${targetReq.tierName} request (${targetReq.ticketId}).\n\nReason: ${reason || 'Additional attendee verification required'}.\n\nPlease reply directly in this in-app thread with updated details so the Elon Musk Official Management Table can review again.`,
      category: 'vip_concierge',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejectMsg, ...prev]);
  };

  // Referral Admin Desk handlers
  const handleUpdateCommissionPercent = (nextPercent: number) => {
    const clamped = Math.min(50, Math.max(0.5, Math.round(nextPercent * 10) / 10));
    setCommissionPercent(clamped);
  };

  const handleApproveReferral = (conversionId: string) => {
    const target = referralConversions.find((c) => c.id === conversionId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    setReferralConversions((prev) =>
      prev.map((c) =>
        c.id === conversionId ? { ...c, status: 'approved', approvedAt: nowIso } : c
      )
    );

    const payoutMsg: InAppInboxMessage = {
      id: `msg-ref-appr-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Referral Commission Desk',
      subject: `Referral Commission Approved: $${target.commissionEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${target.referrerCode})`,
      body: `Referral payout ${target.id} for ${target.itemTitle} (Order ${target.orderId}) has been APPROVED.\n\nReferral Code: ${target.referrerCode}\nCommission Rate: ${target.commissionPercent}%\nCommission Earned: $${target.commissionEarned.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [payoutMsg, ...prev]);
  };

  const handleRejectReferral = (conversionId: string) => {
    setReferralConversions((prev) =>
      prev.map((c) => (c.id === conversionId ? { ...c, status: 'rejected' } : c))
    );
  };

  // Payment Account Request & Admin Issuance handlers
  const handleRequestPaymentAccount = (payload: {
    paymentMethod: 'wire' | 'gift_card' | 'crypto';
    vehicleName: string;
    amountDue: number;
    visitorName: string;
    visitorEmail: string;
    note?: string;
    requestCategory?:
      | 'vehicle'
      | 'merch'
      | 'charity_donation'
      | 'charity_support'
      | 'spin_coins'
      | 'shares'
      | 'personal_wallet'
      | 'crypto_desk';
  }): PaymentAccountRequest => {
    const now = new Date();
    const prefix = payload.paymentMethod === 'gift_card' ? 'GIFT' : payload.paymentMethod.toUpperCase();
    const req: PaymentAccountRequest = {
      id: `ACC-${prefix}-${Date.now().toString().slice(-5)}`,
      paymentMethod: payload.paymentMethod,
      vehicleName: payload.vehicleName,
      amountDue: payload.amountDue,
      visitorName: payload.visitorName,
      visitorEmail: payload.visitorEmail,
      note: payload.note,
      requestCategory: payload.requestCategory || 'vehicle',
      status: 'pending_admin',
      requestedAt: now.toISOString(),
      timeStr: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setPaymentAccountRequests((prev) => [req, ...prev]);

    const methodLabel =
      payload.paymentMethod === 'wire'
        ? 'Wire Transfer / ACH Escrow Account'
        : payload.paymentMethod === 'gift_card'
        ? 'Gift Card Settlement Credentials'
        : 'Elon Musk Cryptocurrency / Doge / USDC Settlement Wallet';
    const requestNoticeMsg: InAppInboxMessage = {
      id: `msg-acct-req-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table',
      subject: `Payment Account Requested (${req.id}): ${methodLabel}`,
      body: `Your request for ${methodLabel} details has been sent to the Elon Musk Official Management Table for account provisioning.\n\nAllocation / Purpose: ${payload.vehicleName}\nAmount Due: $${payload.amountDue.toLocaleString()} USD\nVisitor: ${payload.visitorName} (${payload.visitorEmail})${payload.note ? `\nNote: ${payload.note}` : ''}\n\nOnce the Management Table provisions your private settlement account, it will arrive here in your In-App Inbox and unlock inside your portal.`,
      category:
        payload.requestCategory === 'charity_donation' || payload.requestCategory === 'charity_support'
          ? 'charity_ngo'
          : 'payment_approval',
      read: false,
      timestamp: now.toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(requestNoticeMsg);

    return req;
  };

  const handleIssuePaymentAccount = (requestId: string, accountDetails: string) => {
    const target = paymentAccountRequests.find((r) => r.id === requestId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    setPaymentAccountRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? { ...r, status: 'issued', issuedAccountDetails: accountDetails, issuedAt: nowIso }
          : r
      )
    );

    setAdminPaymentAccounts((prev) => ({
      ...prev,
      wireDetails: target.paymentMethod === 'wire' ? accountDetails : prev.wireDetails,
      giftCardInstructions: target.paymentMethod === 'gift_card' ? accountDetails : prev.giftCardInstructions,
      cryptoAddress: target.paymentMethod === 'crypto' ? accountDetails : prev.cryptoAddress,
      updatedAt: nowIso,
    }));

    const methodLabel =
      target.paymentMethod === 'wire'
        ? 'Wire Transfer / ACH Account'
        : target.paymentMethod === 'gift_card'
        ? 'Gift Card Settlement Account'
        : 'Elon Musk Cryptocurrency / Doge / USDC Wallet';
    const issuedMsg: InAppInboxMessage = {
      id: `msg-acct-issued-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table',
      subject: `${methodLabel} Provisioned (${target.id})`,
      body: `The Elon Musk Official Management Table has provisioned your private ${methodLabel} details for ${target.vehicleName} ($${target.amountDue.toLocaleString()} USD):\n\n${accountDetails}\n\nThis account is also now visible in your vehicle checkout panel. Please submit your reservation once transfer is initiated.`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [issuedMsg, ...prev]);
  };

  const handleSaveAdminPaymentAccounts = (nextAccounts: AdminPaymentAccounts) => {
    const mergedWallets = mergeCompanyWallets(nextAccounts.companyWallets);
    setAdminPaymentAccounts({
      ...nextAccounts,
      companyWallets: mergedWallets,
      cryptoAddress: formatCompanyWalletsSummary(mergedWallets),
      updatedAt: nextAccounts.updatedAt || new Date().toISOString(),
    });
  };

  // Personal Visitor Account Wallet Loads & Individual Payment Approval Controls
  const handleSubmitWalletLoadRequest = (payload: {
    walletSymbol: OfficialWalletSymbol;
    amountUsd: number;
    txReference: string;
    note?: string;
  }) => {
    if (!memberUser?.email) return;
    const wallets = mergeCompanyWallets(adminPaymentAccounts.companyWallets);
    const matchedWallet = wallets.find((w) => w.symbol === payload.walletSymbol) || wallets[0];
    const now = new Date();
    const request: WalletLoadRequest = {
      id: `WLT-${Date.now().toString().slice(-6)}`,
      memberEmail: memberUser.email.trim().toLowerCase(),
      memberName: memberUser.displayName || memberUser.email,
      walletSymbol: matchedWallet.symbol,
      walletName: matchedWallet.name,
      walletAddress: 'Provisioned via Site Management Table',
      amountUsd: Math.round(payload.amountUsd * 100) / 100,
      txReference: payload.txReference.trim(),
      note: payload.note?.trim() || undefined,
      status: 'pending_approval',
      requestedAt: now.toISOString(),
      timeStr: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setWalletLoadRequests((prev) => [request, ...prev]);

    const notice: InAppInboxMessage = {
      id: `msg-wallet-load-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Treasury & Wallet Control',
      recipientEmail: request.memberEmail,
      subject: `Wallet Deposit Submitted (${request.id}) · $${request.amountUsd.toLocaleString()} ${request.walletSymbol}`,
      body: `Your wallet deposit notification of $${request.amountUsd.toLocaleString()} USD via ${request.walletName} (Site Management Table account) has been logged under your Personal Wallet Account.\n\nStatus: Pending Authorized Payment Approval\nReference: ${request.txReference}\n\nAuthorized management will review and release the approved balance to your account.`,
      category: 'payment_approval',
      read: false,
      timestamp: request.requestedAt,
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(notice);
  };

  const handleReviewWalletLoadRequest = (
    requestId: string,
    nextStatus: 'approved' | 'held' | 'rejected',
    adminNotes?: string
  ) => {
    const target = walletLoadRequests.find((r) => r.id === requestId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    const defaultNote =
      nextStatus === 'approved'
        ? 'Deposit verified and released to personal account wallet balance.'
        : nextStatus === 'held'
        ? 'Funds placed on compliance hold by authorized payment control.'
        : 'Deposit reference could not be verified.';

    setWalletLoadRequests((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: nextStatus,
              reviewedAt: nowIso,
              adminNotes: adminNotes?.trim() || defaultNote,
            }
          : r
      )
    );

    if (nextStatus === 'approved' && target.status !== 'approved') {
      const emailKey = target.memberEmail.trim().toLowerCase();
      setMemberWalletBalances((prev) => ({
        ...prev,
        [emailKey]: Math.round(((prev[emailKey] ?? 0) + target.amountUsd) * 100) / 100,
      }));
    }

    const statusLabel =
      nextStatus === 'approved'
        ? 'Approved & Credited'
        : nextStatus === 'held'
        ? 'Placed On Hold'
        : 'Rejected';

    const reviewNotice: InAppInboxMessage = {
      id: `msg-wallet-rev-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Wallet Control',
      recipientEmail: target.memberEmail,
      subject: `Wallet Deposit ${statusLabel} (${target.id})`,
      body: `Authorized payment control has updated your ${target.walletName} deposit of $${target.amountUsd.toLocaleString()} USD (${target.txReference}) to: ${statusLabel}.\n\nControl Notes: ${adminNotes?.trim() || defaultNote}`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [reviewNotice, ...prev]);
  };

  const handleAdjustMemberWalletBalance = (
    memberEmail: string,
    deltaUsd: number,
    walletSymbol: OfficialWalletSymbol,
    reason?: string
  ) => {
    const normalizedEmail = memberEmail.trim().toLowerCase();
    if (!normalizedEmail || !deltaUsd) return;

    const wallets = mergeCompanyWallets(adminPaymentAccounts.companyWallets);
    const matchedWallet = wallets.find((w) => w.symbol === walletSymbol) || wallets[0];
    const now = new Date();
    const nowIso = now.toISOString();

    setMemberWalletBalances((prev) => ({
      ...prev,
      [normalizedEmail]: Math.max(
        0,
        Math.round(((prev[normalizedEmail] ?? 0) + deltaUsd) * 100) / 100
      ),
    }));

    const isCredit = deltaUsd > 0;
    const entry: WalletLoadRequest = {
      id: `WLT-CTRL-${Date.now().toString().slice(-6)}`,
      memberEmail: normalizedEmail,
      memberName:
        memberUser?.email?.toLowerCase() === normalizedEmail
          ? memberUser.displayName || normalizedEmail
          : normalizedEmail,
      walletSymbol: matchedWallet.symbol,
      walletName: matchedWallet.name,
      walletAddress: matchedWallet.address,
      amountUsd: Math.abs(Math.round(deltaUsd * 100) / 100),
      txReference: isCredit ? 'ADMIN-DIRECT-LOAD' : 'ADMIN-HOLD-DEDUCTION',
      note: reason?.trim() || undefined,
      status: isCredit ? 'approved' : 'held',
      requestedAt: nowIso,
      timeStr: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reviewedAt: nowIso,
      adminNotes:
        reason?.trim() ||
        (isCredit
          ? 'Approved & loaded by authorized management control.'
          : 'Held/deducted by authorized management control.'),
    };
    setWalletLoadRequests((prev) => [entry, ...prev]);

    const notice: InAppInboxMessage = {
      id: `msg-wallet-ctrl-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Wallet Control',
      recipientEmail: normalizedEmail,
      subject: isCredit
        ? `Personal Wallet Credited +$${entry.amountUsd.toLocaleString()} (${matchedWallet.symbol})`
        : `Personal Wallet Hold / Adjustment -$${entry.amountUsd.toLocaleString()} (${matchedWallet.symbol})`,
      body: `Authorized payment control has ${
        isCredit ? 'loaded and approved' : 'placed on hold / deducted'
      } $${entry.amountUsd.toLocaleString()} USD on your ${matchedWallet.name} personal wallet account.\n\nNotes: ${entry.adminNotes}`,
      category: 'payment_approval',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [notice, ...prev]);
  };

  // Charity NGO Donation & Country Support Request handlers (directed to Admin & Elon Musk Management)
  const handleSubmitCharityDonation = (donation: CharityDonationRequest) => {
    setCharityDonations((prev) => [donation, ...prev]);

    const donationNoticeMsg: InAppInboxMessage = {
      id: `msg-char-don-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · Charity & NGO Desk',
      subject: `Charity Donation Submitted (${donation.donationId}): ${donation.countryName}`,
      body: `Thank you, ${donation.donorName}. Your humanitarian donation of $${donation.amountUsd.toLocaleString()} USD to ${donation.ngoSectionName} designated for ${donation.countryName} (${donation.crisisType}) has been sent to Elon Musk Management for verification, settlement account provisioning, and official NGO receipt issuance.\n\nPayment Reference: ${donation.paymentReference}\nChannel: ${donation.paymentMethod.toUpperCase()}`,
      category: 'charity_ngo',
      read: false,
      timestamp: donation.submittedAt,
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(donationNoticeMsg);
  };

  const handleApproveCharityDonation = (donationId: string, notes?: string) => {
    const target = charityDonations.find((d) => d.donationId === donationId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    setCharityDonations((prev) =>
      prev.map((d) =>
        d.donationId === donationId
          ? {
              ...d,
              status: 'approved',
              approvedAt: nowIso,
              approvalNotes: notes || 'Verified and allocated by Elon Musk Official Management Table.',
            }
          : d
      )
    );

    const apprMsg: InAppInboxMessage = {
      id: `msg-char-don-appr-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Charity & NGO Desk',
      subject: `Charity Donation APPROVED (${target.donationId}): $${target.amountUsd.toLocaleString()}`,
      body: `Official Philanthropic Clearance: Your donation of $${target.amountUsd.toLocaleString()} USD to ${target.ngoSectionName} for ${target.countryName} has been APPROVED by the Elon Musk Official Management Table.\n\nDonation ID: ${target.donationId}\nReference: ${target.paymentReference}${notes ? `\nManagement Note: ${notes}` : ''}\n\nFunds have been cleared for direct humanitarian relief deployment.`,
      category: 'charity_ngo',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [apprMsg, ...prev]);
  };

  const handleRejectCharityDonation = (donationId: string, reason?: string) => {
    const target = charityDonations.find((d) => d.donationId === donationId);
    if (!target) return;

    setCharityDonations((prev) =>
      prev.map((d) =>
        d.donationId === donationId
          ? { ...d, status: 'rejected', approvalNotes: reason || 'Settlement verification required.' }
          : d
      )
    );

    const rejMsg: InAppInboxMessage = {
      id: `msg-char-don-rej-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Charity & NGO Desk',
      subject: `Charity Donation Update (${target.donationId})`,
      body: `Your charity donation filing (${target.donationId}) requires further settlement verification.\n\nReason: ${reason || 'Please reply with updated transfer confirmation so the Management Table can re-verify.'}`,
      category: 'charity_ngo',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejMsg, ...prev]);
  };

  const handleSubmitCharitySupportRequest = (request: CharitySupportRequest) => {
    setCharitySupportRequests((prev) => [request, ...prev]);

    // If account provisioning is requested, also enqueue a PaymentAccountRequest directly for the Admin Portal Accounts tab
    if (request.needsAccountProvisioning && request.preferredPayoutMethod) {
      const prefix = request.preferredPayoutMethod === 'gift_card' ? 'GIFT' : request.preferredPayoutMethod.toUpperCase();
      const accReq: PaymentAccountRequest = {
        id: `ACC-${prefix}-${Date.now().toString().slice(-5)}`,
        paymentMethod: request.preferredPayoutMethod,
        vehicleName: `NGO Support Grant (${request.requestId}): ${request.countryName} · ${request.aidCategory}`,
        amountDue: request.requestedAmountUsd || 0,
        visitorName: request.applicantName,
        visitorEmail: request.applicantEmail,
        note: `${request.crisisType} · ${request.cityOrZone}`,
        requestCategory: 'charity_support',
        status: 'pending_admin',
        requestedAt: request.submittedAt,
        timeStr: 'Just now',
      };
      setPaymentAccountRequests((prev) => [accReq, ...prev]);
    }

    const supNoticeMsg: InAppInboxMessage = {
      id: `msg-char-sup-${Date.now()}`,
      sender: 'concierge',
      senderName: 'Elon Musk Official Management Table · Humanitarian Relief',
      subject: `Support Request Submitted (${request.requestId}): ${request.countryName}`,
      body: `Your humanitarian support request for ${request.countryName} (${request.cityOrZone}) under ${request.ngoSectionName} has been sent directly to Elon Musk Management for approval and accounts provision.\n\nAid Type: ${request.aidCategory}\nCrisis Category: ${request.crisisType}${request.requestedAmountUsd ? `\nRequested Grant: $${request.requestedAmountUsd.toLocaleString()} USD` : ''}\n\nYou will be notified here in your In-App Inbox once Elon Musk Management approves your request and provisions your relief account.`,
      category: 'charity_ngo',
      read: false,
      timestamp: request.submittedAt,
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(supNoticeMsg);
  };

  const handleApproveCharitySupportRequest = (requestId: string, notes?: string, provisionedAccount?: string) => {
    const target = charitySupportRequests.find((s) => s.requestId === requestId);
    if (!target) return;

    const nowIso = new Date().toISOString();
    setCharitySupportRequests((prev) =>
      prev.map((s) =>
        s.requestId === requestId
          ? {
              ...s,
              status: 'approved',
              approvedAt: nowIso,
              provisionedAccountDetails: provisionedAccount || s.provisionedAccountDetails,
              approvalNotes: notes || 'Approved by Elon Musk Management & NGO Relief Operations.',
            }
          : s
      )
    );

    const apprMsg: InAppInboxMessage = {
      id: `msg-char-sup-appr-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Humanitarian Relief',
      subject: `Humanitarian Support APPROVED (${target.requestId}): ${target.countryName}`,
      body: `Official Approval Notice: Your support request for ${target.countryName} (${target.cityOrZone}) has been APPROVED by Elon Musk Management.\n\nAid Allocation: ${target.aidCategory}\nNGO Division: ${target.ngoSectionName}${provisionedAccount ? `\n\nProvisioned Relief Account / Voucher Details:\n${provisionedAccount}` : ''}${notes ? `\n\nManagement Notes: ${notes}` : ''}`,
      category: 'charity_ngo',
      read: false,
      timestamp: nowIso,
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [apprMsg, ...prev]);
  };

  const handleRejectCharitySupportRequest = (requestId: string, reason?: string) => {
    const target = charitySupportRequests.find((s) => s.requestId === requestId);
    if (!target) return;

    setCharitySupportRequests((prev) =>
      prev.map((s) =>
        s.requestId === requestId
          ? { ...s, status: 'rejected', approvalNotes: reason || 'Additional documentation needed by Elon Musk Management.' }
          : s
      )
    );

    const rejMsg: InAppInboxMessage = {
      id: `msg-char-sup-rej-${Date.now()}`,
      sender: 'admin',
      senderName: 'Elon Musk Official Management Table · Humanitarian Relief',
      subject: `Support Request Update (${target.requestId})`,
      body: `Your humanitarian support filing (${target.requestId}) for ${target.countryName} was not approved at this time.\n\nReason: ${reason || 'Please reply in this thread with additional field verification so the Management Table can re-evaluate.'}`,
      category: 'charity_ngo',
      read: false,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    setInboxMessages((prev) => [rejMsg, ...prev]);
  };

  // Custom Car Listing handlers (Admin Portal)
  const handleAddNewCar = (newCar: TeslaVehicle) => {
    setCustomCars((prev) => [newCar, ...prev]);
  };

  const handleDeleteCustomCar = (carId: string) => {
    setCustomCars((prev) => prev.filter((c) => c.id !== carId));
  };

  // In-App Messaging handlers
  const handleSendInboxMessage = (subject: string, body: string, category: InAppInboxMessage['category']) => {
    const newMsg: InAppInboxMessage = {
      id: `msg-visitor-${Date.now()}`,
      sender: 'visitor',
      senderName: 'Visitor In-App Inquiry',
      subject,
      body,
      category,
      read: true,
      timestamp: new Date().toISOString(),
      timeStr: 'Just now',
      replies: [],
    };
    dispatchInboxMessageWithVisitorLocation(newMsg);

    // Interactive in-app acknowledgement
    setTimeout(() => {
      setInboxMessages((current) =>
        current.map((m) =>
          m.id === newMsg.id
            ? {
                ...m,
                replies: [
                  ...(m.replies || []),
                  {
                    id: `reply-auto-${Date.now()}`,
                    sender: 'concierge',
                    senderName: 'Executive Concierge Desk',
                    body: 'Your message has been sent to the Elon Musk Official Management Table. All responses and account provisioning updates will appear right here in your in-app inbox without needing external email.',
                    timestamp: new Date().toISOString(),
                    timeStr: 'Just now',
                  },
                ],
              }
            : m
        )
      );
    }, 1000);
  };

  const handleSendInboxReply = (messageId: string, replyText: string) => {
    const replyId = `reply-${Date.now()}`;
    const cached = getCachedVisitorLocation();
    const initialReplyBody = cached ? appendVisitorLocation(replyText, cached) : replyText;

    setInboxMessages((prev) =>
      prev.map((m) => {
        if (m.id === messageId) {
          const newReply: InAppReply = {
            id: replyId,
            sender: 'visitor',
            senderName: 'Visitor (You)',
            body: initialReplyBody,
            timestamp: new Date().toISOString(),
            timeStr: 'Just now',
          };
          return { ...m, replies: [...(m.replies || []), newReply] };
        }
        return m;
      })
    );

    if (!initialReplyBody.includes('\nLocation: ')) {
      void resolveVisitorLocationString().then((loc) => {
        setInboxMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? {
                  ...m,
                  replies: (m.replies || []).map((r) =>
                    r.id === replyId ? { ...r, body: appendVisitorLocation(r.body, loc) } : r
                  ),
                }
              : m
          )
        );
      });
    }
  };

  const handleSendAdminReply = (messageId: string, replyText: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => {
        if (m.id === messageId) {
          const newReply: InAppReply = {
            id: `reply-admin-${Date.now()}`,
            sender: 'admin',
            senderName: 'Elon Musk Official Management Table',
            body: replyText,
            timestamp: new Date().toISOString(),
            timeStr: 'Just now',
          };
          return { ...m, read: false, replies: [...(m.replies || []), newReply] };
        }
        return m;
      })
    );
  };

  const handleMarkInboxAsRead = (messageId: string) => {
    setInboxMessages((prev) =>
      prev.map((m) => (m.id === messageId ? { ...m, read: true } : m))
    );
  };

  const handlePreOrderFlyingRoadster = () => {
    requireMemberSignup(
      'Sign up for a free member account to configure and pre-order the Tesla Flying Roadster.',
      () => {
        const roadster = allVehicles.find((v) => v.id === 'tesla-flying-roadster') || allVehicles[0];
        setOrderingVehicle(roadster);
      }
    );
  };

  const handleResetAll = () => {
    setProfile(INITIAL_PROFILE);
    setCompanies(INITIAL_COMPANIES);
    setSpecs(INITIAL_FLYING_CAR_SPECS);
    setGallery(INITIAL_GALLERY);
    setCustomCars([]);
    setInboxMessages(INITIAL_INBOX_MESSAGES);
    try {
      localStorage.clear();
    } catch {}
  };

  const unreadInboxCount = inboxMessages.filter((m) => !m.read).length;
  const phoneNotificationsReady = permissionState === 'granted' && phoneAlertsEnabled;

  const handleRequestPhonePermission = async () => {
    const result = await requestPhoneNotificationPermission();
    setPermissionState(result);
    if (result === 'granted') {
      setPhoneAlertsEnabled(true);
      savePhoneAlertsEnabled(true);
    }
    return result;
  };

  const handleTogglePhoneAlerts = (enabled: boolean) => {
    setPhoneAlertsEnabled(enabled);
    savePhoneAlertsEnabled(enabled);
  };

  const handleToggleSoundAlerts = (enabled: boolean) => {
    setSoundEnabled(enabled);
    saveSoundEnabled(enabled);
  };

  const handleSendTestPhoneNotification = async () => {
    const sentToOs = await dispatchAppNotification({
      title: 'Elon Musk · Executive Alert',
      body: 'Phone notifications and app chime sound are active and working on your device.',
      tag: `test-alert-${Date.now()}`,
      category: 'general',
      playSound: true,
      soundTone: 'approval',
      sendToOs: phoneAlertsEnabled,
    });

    const toastId = `toast-test-${Date.now()}`;
    setActivePushToast({
      id: toastId,
      title: sentToOs ? 'Phone Notification & Sound Sent' : 'In-App Notification & Sound Active',
      body: sentToOs
        ? 'Check your phone notification shade — device banner & chime dispatched.'
        : 'Notification chime played! Tap Enable Phone Notifications to also show OS lockscreen banners.',
      category: 'general',
    });
    if (pushToastTimerRef.current !== null) {
      window.clearTimeout(pushToastTimerRef.current);
    }
    pushToastTimerRef.current = window.setTimeout(() => {
      setActivePushToast((curr) => (curr?.id === toastId ? null : curr));
    }, 6000);
  };

  const visitorReferralConversions = referralConversions.filter(
    (c) => c.referrerCode.toUpperCase() === visitorReferralCode.toUpperCase()
  );

  const visitorReferralEarnedUsd = visitorReferralConversions
    .filter((c) => c.status === 'approved')
    .reduce((sum, c) => sum + c.commissionEarned, 0);

  if (lockoutStatus.isLocked) {
    return <SiteLockoutScreen remainingMs={lockoutStatus.remainingMs} />;
  }

  return (
    <div className="relative min-h-screen bg-[#040a18] text-slate-100 flex flex-col font-sans selection:bg-blue-600/30 selection:text-blue-200">
      {/* Global Main Page Background Photo Layer */}
      <div className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden" aria-hidden="true">
        <img
          src={normalizePhotoSrc('/assets/aistudio/elonxxx0_5bf1f316.jpg')}
          alt=""
          loading="eager"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={(e) => handleImageFallback(e)}
          className="w-full h-full object-cover object-top opacity-25 brightness-75 contrast-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040a18]/75 via-[#040a18]/70 to-[#040a18]/92" />
      </div>

      {/* Clean Single-Row Navigation Header */}
      <Navbar
        onOpenContentStudio={() => setIsContentStudioOpen(true)}
        onOpenRsvp={() => handleOpenRsvp('christmas-fan-card')}
        onOpenMyOrders={() =>
          requireMemberSignup(
            'Sign up or sign in to view and track your Tesla vehicle and merchandise orders.',
            () => setIsMyOrdersOpen(true)
          )
        }
        onPreOrderRoadster={handlePreOrderFlyingRoadster}
        onOpenInbox={() =>
          requireMemberSignup(
            'Sign up or sign in to open your Elon Musk Official In-App Inbox.',
            () => setIsInboxOpen(true)
          )
        }
        inboxUnreadCount={unreadInboxCount}
        onOpenAdminPortal={() => setIsAdminPortalOpen(true)}
        galleryCount={gallery.length}
        ordersCount={orders.length}
        isAdmin={isAdmin}
        activeFeature={activeFeature}
        onSelectFeature={handleSelectFeature}
        activePage={activePage}
        onSelectPage={handleSelectPage}
        onOpenReferralModal={() =>
          requireMemberSignup(
            'Sign up or sign in to open your Member Referral Dashboard and personalized sharing links.',
            () => setIsMemberReferralDashboardOpen(true)
          )
        }
        commissionPercent={commissionPercent}
        onOpenCharity={() =>
          requireMemberSignup(
            'Sign up or sign in to access Official Charity NGO donations and country relief support.',
            () => setIsCharityOpen(true)
          )
        }
        onOpenNotificationSettings={() =>
          requireMemberSignup(
            'Sign up or sign in to configure phone notifications and alert sound preferences.',
            () => setIsNotificationSettingsOpen(true)
          )
        }
        phoneNotificationsReady={phoneNotificationsReady}
        soundEnabled={soundEnabled}
        currentUser={memberUser}
        memberWalletBalance={
          computeMemberWalletStats(
            memberUser?.email,
            walletLoadRequests,
            memberWalletBalances
          ).approvedBalanceUsd
        }
        onOpenAuthModal={(tab) => handleOpenAuthModal(tab)}
      />

      {/* Main Content Area: Clean Feature Hub by default, displays each tapped feature individually */}
      <main className="flex-1 relative z-10">
        {activeFeature === 'hub' ? (
          <FeatureHub
            profile={profile}
            gallery={gallery}
            currentUser={memberUser}
            galleryCount={gallery.length}
            ordersCount={orders.length}
            unreadInboxCount={unreadInboxCount}
            commissionPercent={commissionPercent}
            memberWalletBalance={
              computeMemberWalletStats(
                memberUser?.email,
                walletLoadRequests,
                memberWalletBalances
              ).approvedBalanceUsd
            }
            simulatedSharePrice={simulatedSharePrice}
            christmasGiftsCount={claimedGifts.length}
            onSelectSection={(section) => handleSelectFeature(section)}
            onOpenLightbox={(idx) => setLightboxIndex(idx)}
            onOpenVip={() => handleOpenRsvp('christmas-fan-card')}
            onOpenCharity={() =>
              requireMemberSignup(
                'Sign up or sign in to access Official Charity NGO donations and country relief support.',
                () => setIsCharityOpen(true)
              )
            }
            onOpenInbox={() =>
              requireMemberSignup(
                'Sign up or sign in to open your Elon Musk Official In-App Inbox.',
                () => setIsInboxOpen(true)
              )
            }
            onOpenOrders={() =>
              requireMemberSignup(
                'Sign up or sign in to view and track your Tesla vehicle and merchandise orders.',
                () => setIsMyOrdersOpen(true)
              )
            }
            onOpenReferral={() =>
              requireMemberSignup(
                'Sign up or sign in to open your Member Referral Dashboard and personalized sharing links.',
                () => setIsMemberReferralDashboardOpen(true)
              )
            }
            onOpenNotifications={() =>
              requireMemberSignup(
                'Sign up or sign in to configure phone notifications and alert sound preferences.',
                () => setIsNotificationSettingsOpen(true)
              )
            }
            onOpenAuth={(tab) => handleOpenAuthModal(tab)}
          />
        ) : (
          <div
            key={`${activeFeature}-${slideDirection}`}
            className={`w-full overflow-x-hidden ${slideDirection === 'forward' ? 'animate-slide-in-forward' : 'animate-slide-in-backward'}`}
          >
            {/* Sticky Easy Wayfinding Bar */}
            <div className="sticky top-16 sm:top-18 z-30 bg-[#050d21]/95 backdrop-blur-xl border-b border-blue-800/70 shadow-md">
              <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      handleSelectFeature('hub');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="min-h-[42px] inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600/25 hover:bg-blue-600/45 border border-blue-400/70 text-xs sm:text-sm font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 shadow-sm"
                  >
                    <ArrowLeft className="w-4 h-4 shrink-0" />
                    <span>Back to Home</span>
                  </button>

                  <span className="text-xs sm:text-sm font-semibold text-blue-100 truncate">
                    {activeFeature === 'socials'
                      ? 'Official Social Channels'
                      : PAGES_CONFIG.find((p) => p.id === activeFeature)?.name || 'Section View'}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      requireMemberSignup(
                        'Sign up or sign in to open your Elon Musk Official In-App Inbox.',
                        () => setIsInboxOpen(true)
                      )
                    }
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#08152e] hover:bg-blue-900/50 border border-blue-800/70 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-blue-300" />
                    <span className="hidden sm:inline">Help / Messages</span>
                    <span className="sm:hidden">Help</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#08152e] hover:bg-blue-900/50 border border-blue-800/70 text-xs sm:text-sm font-semibold text-blue-100 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                    title="Scroll back to top"
                  >
                    <ArrowUp className="w-3.5 h-3.5 text-blue-300" />
                    <span>Top</span>
                  </button>
                </div>
              </div>
            </div>

            {activeFeature === 'christmas-gifts' && (
              <ChristmasGiftSection
                currentUser={memberUser}
                freeSpinsRemaining={freeSpinsRemaining}
                spinCoinBalance={spinCoinBalance}
                spinCoinRecharges={spinCoinRecharges}
                claimedGifts={claimedGifts}
                adminPaymentAccounts={adminPaymentAccounts}
                paymentAccountRequests={paymentAccountRequests}
                soundEnabled={soundEnabled}
                onSpendCoinsForSpin={handleSpendCoinsForSpin}
                onSubmitCoinRecharge={handleSubmitSpinCoinRecharge}
                onRequestPaymentAccount={handleRequestPaymentAccount}
                onClaimGift={handleClaimChristmasGift}
                onOpenInbox={() =>
                  requireMemberSignup(
                    'Sign up or sign in to open your Elon Musk Official In-App Inbox.',
                    () => setIsInboxOpen(true)
                  )
                }
              />
            )}

            {activeFeature === 'executive' && (
              <HeroSection
                profile={profile}
                gallery={gallery}
                onOpenGallery={() => handleSelectPage('gallery')}
                onOpenLightbox={(idx) => setLightboxIndex(idx)}
                onOpenRsvp={handleOpenRsvp}
                onSelectPage={handleSelectPage}
                referralCode={visitorReferralCode}
                commissionPercent={commissionPercent}
                referralEarnedUsd={visitorReferralEarnedUsd}
                onOpenReferralModal={() =>
                  requireMemberSignup(
                    'Sign up or sign in to open your Member Referral Dashboard and personalized sharing links.',
                    () => setIsMemberReferralDashboardOpen(true)
                  )
                }
                onOpenCharity={() =>
                  requireMemberSignup(
                    'Sign up or sign in to access Official Charity NGO donations and country relief support.',
                    () => setIsCharityOpen(true)
                  )
                }
              />
            )}

            {activeFeature === 'enterprises' && (
              <AboutCompaniesSection
                profile={profile}
                companies={companies}
                onOpenContentStudio={() => setIsContentStudioOpen(true)}
                onSelectPage={handleSelectPage}
              />
            )}

            {activeFeature === 'flying-roadster' && (
              <FlyingRoadsterSection
                specs={specs}
                onOpenContentStudio={() => setIsContentStudioOpen(true)}
                onPreOrderFlyingCar={handlePreOrderFlyingRoadster}
                onSelectPage={handleSelectPage}
              />
            )}

            {activeFeature === 'showroom' && (
              <TeslaShowroomSection
                vehicles={allVehicles}
                onSelectVehicleToOrder={(vehicle) => setOrderingVehicle(vehicle)}
                onSelectMerchToOrder={(product, initialTierId, initialSize) =>
                  setOrderingMerch({ product, initialTierId, initialSize })
                }
                onOpenMyOrders={() => setIsMyOrdersOpen(true)}
                ordersCount={orders.length}
                onSelectPage={handleSelectPage}
              />
            )}

            {activeFeature === 'shares' && (
              <TeslaSharesSection
                onOpenPurchaseModal={(qty) => {
                  setShareModalInitialQty(qty || 25);
                  setIsShareModalOpen(true);
                }}
                onViewCertificateSample={() => {
                  setSelectedShareCertOrder({
                    orderId: 'TSLA-SAMPLE',
                    certificateNumber: 'TSLA-DRS-2026-894102',
                    shareQuantity: 100,
                    sharePrice: simulatedSharePrice,
                    totalInvestment: Math.round(100 * simulatedSharePrice * 100) / 100,
                    custodyType: 'drs_computershare',
                    investorName: profile.name || 'Elon Musk',
                    investorEmail: 'shareholder@tesla.com',
                    investorPhone: '+1 (512) 555-0199',
                    investorType: 'individual',
                    paymentMethod: 'wire',
                    paymentStatus: 'approved',
                    orderDate: new Date().toLocaleDateString(),
                    approvalNotes: 'Official Delaware Archival Sample Certificate'
                  });
                }}
                onSelectPage={handleSelectPage}
                approvedSharesCount={shareOrders.filter(s => s.paymentStatus === 'approved').length}
                simulatedSharePrice={simulatedSharePrice}
                onAdjustSimulatedPrice={(nextPrice) =>
                  setSimulatedSharePrice(Math.min(450, Math.max(150, Math.round(nextPrice * 100) / 100)))
                }
                isMarketSimRunning={isMarketSimRunning}
                onToggleMarketSim={() => setIsMarketSimRunning((prev) => !prev)}
                priceAlerts={priceAlerts}
                onCreatePriceAlert={handleCreatePriceAlert}
                onDeletePriceAlert={handleDeletePriceAlert}
                onOpenInbox={() => setIsInboxOpen(true)}
              />
            )}

            {activeFeature === 'gallery' && (
              <GallerySection
                gallery={gallery}
                onOpenLightbox={(index) => setLightboxIndex(index)}
                onSelectPage={handleSelectPage}
              />
            )}

            {activeFeature === 'socials' && <OfficialSocialsSection />}

            {activeFeature !== 'socials' && (
              <PagePaginationFooter
                activePage={activePage}
                onSelectPage={handleSelectPage}
                onPrimaryAction={handlePrimaryAction}
                onBackToHome={() => handleSelectFeature('hub')}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer
        onOpenRsvp={() => handleOpenRsvp('christmas-fan-card')}
        onSelectFeature={handleSelectFeature}
        onOpenCharity={() =>
          requireMemberSignup(
            'Sign up or sign in to access Official Charity NGO donations and country relief support.',
            () => setIsCharityOpen(true)
          )
        }
        onOpenAuthModal={(tab) => handleOpenAuthModal(tab)}
        isMemberSignedIn={memberUser !== null}
      />

      {/* Interactive Lightbox Modal */}
      {lightboxIndex !== null && (
        <LightboxModal
          isOpen={lightboxIndex !== null}
          currentIndex={lightboxIndex}
          gallery={gallery}
          onClose={() => setLightboxIndex(null)}
          onNavigate={(newIndex) => setLightboxIndex(newIndex)}
        />
      )}

      {/* Custom Caption Editor Modal (Admin Only) */}
      {isAdmin && editingItem && (
        <CaptionEditorModal
          isOpen={editingItem !== null}
          item={editingItem}
          onClose={() => setEditingItem(null)}
          onSave={handleSaveCaption}
        />
      )}

      {/* Add Photo Modal (Admin Only) */}
      {isAdmin && (
        <AddPhotoModal
          isOpen={isAddPhotoOpen}
          onClose={() => setIsAddPhotoOpen(false)}
          onAdd={handleAddPhoto}
        />
      )}

      {/* Tesla Vehicle Ordering & Pre-Order Modal */}
      <TeslaOrderModal
        isOpen={orderingVehicle !== null}
        vehicle={orderingVehicle}
        onClose={() => setOrderingVehicle(null)}
        onOrderCompleted={handleOrderCompleted}
        defaultReferralCode={appliedReferralCode}
        commissionPercent={commissionPercent}
        adminPaymentAccounts={adminPaymentAccounts}
        paymentAccountRequests={paymentAccountRequests}
        onRequestPaymentAccount={handleRequestPaymentAccount}
        onOpenInbox={() => setIsInboxOpen(true)}
        defaultCustomerName={memberUser?.displayName || ''}
        defaultCustomerEmail={memberUser?.email || ''}
      />

      {/* Official Merchandise Ordering Modal (Black Unisex T-Shirt & 3D Trucker Hat) */}
      <MerchOrderModal
        isOpen={orderingMerch !== null}
        product={orderingMerch?.product || null}
        initialTierId={orderingMerch?.initialTierId}
        initialSize={orderingMerch?.initialSize}
        onClose={() => setOrderingMerch(null)}
        onOrderCompleted={handleOrderCompleted}
        defaultReferralCode={appliedReferralCode}
        commissionPercent={commissionPercent}
        adminPaymentAccounts={adminPaymentAccounts}
        paymentAccountRequests={paymentAccountRequests}
        onRequestPaymentAccount={handleRequestPaymentAccount}
        onOpenInbox={() => setIsInboxOpen(true)}
        defaultCustomerName={memberUser?.displayName || ''}
        defaultCustomerEmail={memberUser?.email || ''}
      />

      {/* My Active Tesla Orders Tracker Modal */}
      <MyOrdersModal
        isOpen={isMyOrdersOpen}
        onClose={() => setIsMyOrdersOpen(false)}
        orders={orders}
        onCancelOrder={handleCancelOrder}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onAttachTrackingUrl={handleAttachTrackingUrl}
        isAdmin={isAdmin}
        onOpenInbox={() => setIsInboxOpen(true)}
        onOrderNewCar={() => {
          handleSelectPage('showroom');
        }}
      />

      {/* In-App Messaging & Threaded Communication Modal (No 3rd Party) */}
      <InAppInboxModal
        isOpen={isInboxOpen}
        onClose={() => setIsInboxOpen(false)}
        messages={inboxMessages}
        onSendMessage={handleSendInboxMessage}
        onSendReply={handleSendInboxReply}
        onMarkAsRead={handleMarkInboxAsRead}
        onOpenNotificationSettings={() => setIsNotificationSettingsOpen(true)}
        phoneNotificationsReady={phoneNotificationsReady}
      />

      {/* Hidden Admin Portal: Payment Approvals, New Car Listings & Admin Replies */}
      <HiddenAdminPortalModal
        isOpen={isAdminPortalOpen}
        onClose={() => setIsAdminPortalOpen(false)}
        onAdminAuthenticated={() => {
          setIsAdmin(true);
          try {
            localStorage.setItem('elon_admin_access', 'true');
          } catch {}
        }}
        orders={orders}
        vehicles={allVehicles}
        customCars={customCars}
        inboxMessages={inboxMessages}
        shareOrders={shareOrders}
        vipRequests={vipRequests}
        referralConversions={referralConversions}
        commissionPercent={commissionPercent}
        onUpdateCommissionPercent={handleUpdateCommissionPercent}
        onApproveReferral={handleApproveReferral}
        onRejectReferral={handleRejectReferral}
        paymentAccountRequests={paymentAccountRequests}
        adminPaymentAccounts={adminPaymentAccounts}
        onIssuePaymentAccount={handleIssuePaymentAccount}
        onSaveAdminPaymentAccounts={handleSaveAdminPaymentAccounts}
        onApprovePayment={handleApprovePayment}
        onRejectPayment={handleRejectPayment}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onApproveShareOrder={handleApproveShareOrder}
        onRejectShareOrder={handleRejectShareOrder}
        onApproveVipRequest={handleApproveVipRequest}
        onRejectVipRequest={handleRejectVipRequest}
        onAddNewCar={handleAddNewCar}
        onDeleteCustomCar={handleDeleteCustomCar}
        onSendAdminReply={handleSendAdminReply}
        charityDonations={charityDonations}
        charitySupportRequests={charitySupportRequests}
        onApproveCharityDonation={handleApproveCharityDonation}
        onRejectCharityDonation={handleRejectCharityDonation}
        onApproveCharitySupport={handleApproveCharitySupportRequest}
        onRejectCharitySupport={handleRejectCharitySupportRequest}
        walletLoadRequests={walletLoadRequests}
        memberWalletBalances={memberWalletBalances}
        onReviewWalletLoadRequest={handleReviewWalletLoadRequest}
        onAdjustMemberWalletBalance={handleAdjustMemberWalletBalance}
        btcInvestments={btcInvestments}
        onApproveBtcInvestment={handleApproveBtcInvestment}
        onRejectBtcInvestment={handleRejectBtcInvestment}
        spinCoinRecharges={spinCoinRecharges}
        onApproveSpinCoinRecharge={handleApproveSpinCoinRecharge}
        onRejectSpinCoinRecharge={handleRejectSpinCoinRecharge}
        onSendSystemBroadcast={(subject, body) => {
          const bcast: InAppInboxMessage = {
            id: `msg-bcast-${Date.now()}`,
            sender: 'admin',
            senderName: 'Tesla Executive Command',
            subject,
            body,
            category: 'general',
            read: false,
            timestamp: new Date().toISOString(),
            timeStr: 'Just now',
            replies: [],
          };
          setInboxMessages((prev) => [bcast, ...prev]);
        }}
      />

      {/* TSLA Share Direct Purchase Modal */}
      <TeslaSharePurchaseModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        initialQuantity={shareModalInitialQty}
        currentSharePrice={simulatedSharePrice}
        onOrderCompleted={handleShareOrderCompleted}
        onViewCertificate={(order) => {
          setSelectedShareCertOrder(order);
        }}
        defaultReferralCode={appliedReferralCode}
        commissionPercent={commissionPercent}
        defaultInvestorName={memberUser?.displayName || ''}
        defaultInvestorEmail={memberUser?.email || ''}
        adminPaymentAccounts={adminPaymentAccounts}
        paymentAccountRequests={paymentAccountRequests}
        onRequestPaymentAccount={handleRequestPaymentAccount}
        onOpenInbox={() => setIsInboxOpen(true)}
      />

      {/* Official Delaware Stock Ownership Certificate Modal */}
      <ShareCertificateModal
        isOpen={selectedShareCertOrder !== null}
        onClose={() => setSelectedShareCertOrder(null)}
        order={selectedShareCertOrder}
      />

      {/* Content Studio & Django Admin Simulator Modal (Admin Only) */}
      {isAdmin && (
        <ContentStudioModal
          isOpen={isContentStudioOpen}
          onClose={() => setIsContentStudioOpen(false)}
          profile={profile}
          companies={companies}
          specs={specs}
          gallery={gallery}
          onUpdateProfile={setProfile}
          onUpdateCompanies={setCompanies}
          onUpdateSpecs={setSpecs}
          onUpdateGallery={setGallery}
          onEditGalleryItem={(item) => setEditingItem(item)}
          onAddNewPhoto={() => setIsAddPhotoOpen(true)}
          onResetAll={handleResetAll}
        />
      )}

      {/* VIP RSVP Greet Pass & Christmas Fan Card Modal */}
      <RsvpModal
        isOpen={isRsvpOpen}
        onClose={() => setIsRsvpOpen(false)}
        onSubmitVipRequest={handleSubmitVipRequest}
        onOpenInbox={() => setIsInboxOpen(true)}
        defaultReferralCode={appliedReferralCode}
        commissionPercent={commissionPercent}
        defaultName={memberUser?.displayName || ''}
        defaultEmail={memberUser?.email || ''}
        defaultTier={rsvpDefaultTier}
      />

      {/* Visitor Referral Code & Commission Earnings Calculator Modal */}
      <ReferralModal
        isOpen={isReferralModalOpen}
        onClose={() => setIsReferralModalOpen(false)}
        visitorReferralCode={visitorReferralCode}
        commissionPercent={commissionPercent}
        conversions={referralConversions}
        onOpenMemberDashboard={() => {
          setIsReferralModalOpen(false);
          setIsMemberReferralDashboardOpen(true);
        }}
      />

      {/* Individual Member Referral Dashboard Modal */}
      <MemberReferralDashboardModal
        isOpen={isMemberReferralDashboardOpen}
        onClose={() => setIsMemberReferralDashboardOpen(false)}
        memberUser={memberUser}
        referralCode={visitorReferralCode}
        commissionPercent={commissionPercent}
        conversions={referralConversions}
        onOpenCalculator={() => {
          setIsMemberReferralDashboardOpen(false);
          setIsReferralModalOpen(true);
        }}
      />

      {/* Official Elon Musk Charity NGO & Global Relief Modal */}
      <CharityDonationModal
        isOpen={isCharityOpen}
        onClose={() => setIsCharityOpen(false)}
        donations={charityDonations}
        supportRequests={charitySupportRequests}
        onSubmitDonation={handleSubmitCharityDonation}
        onSubmitSupportRequest={handleSubmitCharitySupportRequest}
        adminPaymentAccounts={adminPaymentAccounts}
        paymentAccountRequests={paymentAccountRequests}
        onRequestPaymentAccount={handleRequestPaymentAccount}
        onOpenInbox={() => setIsInboxOpen(true)}
        defaultVisitorName={memberUser?.displayName || ''}
        defaultVisitorEmail={memberUser?.email || ''}
      />

      {/* Phone Notifications & Sound Settings Modal */}
      <NotificationSettingsModal
        isOpen={isNotificationSettingsOpen}
        onClose={() => setIsNotificationSettingsOpen(false)}
        permissionState={permissionState}
        phoneAlertsEnabled={phoneAlertsEnabled}
        soundEnabled={soundEnabled}
        onRequestPermission={handleRequestPhonePermission}
        onTogglePhoneAlerts={handleTogglePhoneAlerts}
        onToggleSound={handleToggleSoundAlerts}
        onSendTestNotification={handleSendTestPhoneNotification}
      />

      {/* Executive Email Registration & Member Sign-In Modal */}
      <MemberAuthModal
        isOpen={isAuthModalOpen}
        initialTab={authModalInitialTab}
        gateNotice={authGateNotice}
        currentUser={memberUser}
        onUserUpdated={setMemberUser}
        companyWallets={mergeCompanyWallets(adminPaymentAccounts.companyWallets)}
        walletLoadRequests={walletLoadRequests}
        memberWalletBalances={memberWalletBalances}
        onSubmitWalletLoadRequest={handleSubmitWalletLoadRequest}
        paymentAccountRequests={paymentAccountRequests}
        onRequestPaymentAccount={handleRequestPaymentAccount}
        onOpenInbox={() => setIsInboxOpen(true)}
        visitorReferralCode={visitorReferralCode}
        commissionPercent={commissionPercent}
        referralEarnedUsd={visitorReferralEarnedUsd}
        referralConversionsCount={visitorReferralConversions.length}
        onOpenReferralDashboard={() => {
          setIsAuthModalOpen(false);
          setIsMemberReferralDashboardOpen(true);
        }}
        onAccessGranted={(member, isNewRegistration) => {
          const pending = pendingAuthActionRef.current;
          pendingAuthActionRef.current = null;
          setAuthGateNotice(null);

          if (pending) {
            window.setTimeout(() => {
              pending();
            }, 90);
          }

          const toastId = `toast-auth-${Date.now()}`;
          setActivePushToast({
            id: toastId,
            title: isNewRegistration
              ? 'Full Platform Access Unlocked'
              : 'Member Access Verified',
            body: isNewRegistration
              ? `Welcome, ${member.displayName || member.email || 'Member'}. All platform features are now unlocked.`
              : `Welcome back, ${member.displayName || member.email || 'Member'}. Full platform access is active.`,
            category: 'general',
          });
          if (pushToastTimerRef.current !== null) {
            window.clearTimeout(pushToastTimerRef.current);
          }
          pushToastTimerRef.current = window.setTimeout(() => {
            setActivePushToast((curr) => (curr?.id === toastId ? null : curr));
          }, 5000);
        }}
        onClose={() => {
          setIsAuthModalOpen(false);
          setAuthGateNotice(null);
          pendingAuthActionRef.current = null;
        }}
      />

      {/* Top Floating Mobile-Style Push Notification Toast */}
      {activePushToast && (
        <div
          onClick={() => {
            setActivePushToast(null);
            requireMemberSignup(
              'Sign up or sign in to open your Elon Musk Official In-App Inbox.',
              () => setIsInboxOpen(true)
            );
          }}
          role="status"
          aria-live="polite"
          className="fixed top-20 left-1/2 -translate-x-1/2 sm:left-auto sm:right-6 sm:translate-x-0 z-[65] w-[92vw] sm:w-96 p-3.5 rounded-2xl bg-[#07142b]/95 border border-blue-400/70 shadow-2xl backdrop-blur-xl cursor-pointer hover:border-blue-300 transition-all animate-fadeIn"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-red-600 flex items-center justify-center text-white shrink-0 shadow">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-blue-300 truncate">
                  {activePushToast.title}
                </span>
                <span className="text-[10px] font-mono text-slate-400 shrink-0">Now</span>
              </div>
              <p className="text-xs text-slate-200 mt-0.5 line-clamp-2 leading-snug">
                {activePushToast.body}
              </p>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActivePushToast(null);
              }}
              aria-label="Dismiss notification banner"
              className="p-1 text-slate-400 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <OfflineIndicator />

      {/* Floating Notification-Based Executive Chat Widget (Signed-In Members Only) */}
      {memberUser && (
        <ExecutiveChatWidget
          onOpenVipModal={() => handleOpenRsvp('christmas-fan-card')}
          onOpenTeslaOrderModal={(v) => setOrderingVehicle(v || allVehicles[0])}
          onAddOrderDirect={handleOrderCompleted}
          onSubmitVipRequest={handleSubmitVipRequest}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSoundAlerts}
          phoneAlertsEnabled={phoneAlertsEnabled}
        />
      )}
    </div>
  );
}
