import React, { useState, useRef, useEffect } from 'react';
import {
  Gift,
  RotateCw,
  CheckCircle2,
  Mail,
  PackageCheck,
  Volume2,
  Coins,
  Wallet,
  CreditCard,
  HelpCircle,
  Lock,
  AlertCircle,
  Plus,
  Minus,
  ShieldCheck,
  Clock,
  Send,
} from 'lucide-react';
import {
  AdminPaymentAccounts,
  ChristmasGiftClaim,
  GiftCardPhotoUpload,
  OfficialWalletSymbol,
  PaymentAccountRequest,
  SpinCoinRechargeRequest,
} from '../types';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { handleImageFallback, normalizePhotoSrc } from '../utils/photoHelper';
import { formatUsd } from '../utils/safeStorage';
import { mergeCompanyWallets } from '../data/officialWallets';
import {
  ACCEPTED_GIFT_CARD_TYPES,
  GiftCardPaymentPanel,
} from './GiftCardPaymentPanel';
import { ChristmasGiftWinModal } from './ChristmasGiftWinModal';

import modelSPlaidImg from '../assets/images/car_model_s_plaid_1794559268213.jpg';
import cybertruckBeastImg from '../assets/images/car_cybertruck_beast_1794559269948.jpg';
import modelXPlaidImg from '../assets/images/model_x_plaid_clean_1794681492918.jpg';
import truckerHat3dImg from '../assets/images/trucker_hat_3d_1794753137542.jpg';
import blackUnisexTshirtImg from '../assets/images/black_unisex_tshirt_1794753137548.jpg';
import starlinkKitImg from '../assets/images/christmas_starlink_kit_1796588701208.jpg';
import teslaDeviceImg from '../assets/images/christmas_tesla_device_1796588701143.jpg';
import christmasShowcaseImg from '../assets/images/christmas_gift_showcase_1796588701331.jpg';

export const SPIN_COST_COINS = 10;
export const WIN_PROBABILITY = 0.34; // ~34% win chance — not all the time does someone win

export interface HiddenChristmasGift {
  id: string;
  title: string;
  category: 'car' | 'cap' | 'device' | 'starlink' | 'vip';
  categoryText: string;
  valueUsd: number;
  image: string;
  description: string;
  includes: string[];
  dropWeight: number;
  needsSize?: boolean;
}

// Hidden mystery prize pool — NEVER displayed to fans unless they land on a winning spin
const HIDDEN_GIFTS_POOL: HiddenChristmasGift[] = [
  {
    id: 'gift-3d-cap',
    title: 'Official 3D Sculpted Fan Cap',
    category: 'cap',
    categoryText: 'Caps & Apparel',
    valueUsd: 150,
    image: truckerHat3dImg,
    description:
      'Structured matte-black collector cap with raised 3D X monogram, breathable mesh back, and holiday gift sleeve.',
    includes: ['Adjustable or Fitted Sizing', 'Collector Rigid Sleeve', 'Free Priority Post'],
    dropWeight: 26,
    needsSize: true,
  },
  {
    id: 'gift-apparel-bundle',
    title: 'Collector Unisex Tee & Cap Bundle',
    category: 'cap',
    categoryText: 'Caps & Apparel',
    valueUsd: 350,
    image: blackUnisexTshirtImg,
    description:
      'Supima heavyweight matte-black X signature shirt paired with the sculpted 3D Trucker Cap in a gift presentation box.',
    includes: ['Heavyweight Crew Tee', '3D Sculpted Trucker Cap', 'Numbered Authenticity Card'],
    dropWeight: 20,
    needsSize: true,
  },
  {
    id: 'gift-christmas-vip',
    title: 'Christmas Executive VIP Pass & Gift Box',
    category: 'vip',
    categoryText: 'Holiday VIP Pass',
    valueUsd: 1000,
    image: christmasShowcaseImg,
    description:
      'Engraved Christmas Limited Fan Card inside a crimson velvet presentation box granting priority concierge access.',
    includes: ['Numbered Christmas Card', 'Signed Holiday Print', 'Direct Inbox Concierge'],
    dropWeight: 18,
  },
  {
    id: 'gift-tesla-device',
    title: 'Tesla Satellite Smartphone & Dock',
    category: 'device',
    categoryText: 'Tesla Device',
    valueUsd: 1299,
    image: teslaDeviceImg,
    description:
      'Satellite-capable matte-black Tesla handset paired with a machined aluminum wireless desktop power dock.',
    includes: ['Satellite Handset (512GB)', 'Machined PowerDock', 'Solar Travel Cable'],
    dropWeight: 14,
  },
  {
    id: 'gift-starlink-kit',
    title: 'Starlink Satellite Kit + 1 Year Plan',
    category: 'starlink',
    categoryText: 'Starlink Hardware',
    valueUsd: 1499,
    image: starlinkKitImg,
    description:
      'Complete SpaceX Starlink flat high-speed satellite terminal, dual-band Wi-Fi router, and 12 months residential service.',
    includes: ['Starlink Dish & Stand', 'Gen-3 Wi-Fi Router', '12 Months Prepaid Service'],
    dropWeight: 13,
  },
  {
    id: 'gift-powerwall-device',
    title: 'Tesla Home Energy & Wall Charger Bundle',
    category: 'device',
    categoryText: 'Tesla Device',
    valueUsd: 2500,
    image: modelXPlaidImg,
    description:
      'Universal Tesla Wall Connector paired with a $2,000 home energy credit voucher and dual NFC smart key cards.',
    includes: ['Universal Wall Connector', '$2,000 Energy Voucher', '2x Matte NFC Key Cards'],
    dropWeight: 5,
  },
  {
    id: 'gift-model-s-plaid',
    title: '2026 Tesla Model S Plaid',
    category: 'car',
    categoryText: 'Electric Car',
    valueUsd: 99990,
    image: modelSPlaidImg,
    description:
      'Flagship 1,020 HP tri-motor Tesla sedan in holiday Ultra Red or choice of factory finish with Supercharger access.',
    includes: ['Full Vehicle Allocation', 'Home Wall Connector', 'VIP Holiday Key Box'],
    dropWeight: 2,
  },
  {
    id: 'gift-cybertruck',
    title: '2026 Tesla Cybertruck Cyberbeast',
    category: 'car',
    categoryText: 'Electric Truck',
    valueUsd: 99990,
    image: cybertruckBeastImg,
    description:
      'Stainless steel 845 HP tri-motor electric pickup with motorized vault cover and Powershare home backup gateway.',
    includes: ['Tri-Motor Stainless Truck', 'Vault Cargo Dividers', 'Powershare Home Kit'],
    dropWeight: 2,
  },
];

interface WheelSegment {
  id: string;
  label: string;
  isWin: boolean;
  fillColor: string;
  textColor: string;
}

// 10 mystery segments — NO gift names or photos revealed on the wheel
const WHEEL_SEGMENTS: WheelSegment[] = [
  { id: 'seg-0', label: 'Mystery Gift', isWin: true, fillColor: '#991b1b', textColor: '#fde68a' },
  { id: 'seg-1', label: 'Try Again', isWin: false, fillColor: '#0c1c3a', textColor: '#cbd5e1' },
  { id: 'seg-2', label: 'No Prize', isWin: false, fillColor: '#172554', textColor: '#cbd5e1' },
  { id: 'seg-3', label: 'Mystery Vault', isWin: true, fillColor: '#b91c1c', textColor: '#fef08a' },
  { id: 'seg-4', label: 'Not This Time', isWin: false, fillColor: '#09152b', textColor: '#cbd5e1' },
  { id: 'seg-5', label: 'Better Luck', isWin: false, fillColor: '#1e3a8a', textColor: '#cbd5e1' },
  { id: 'seg-6', label: 'Mystery Box', isWin: true, fillColor: '#991b1b', textColor: '#fde68a' },
  { id: 'seg-7', label: 'Missed It', isWin: false, fillColor: '#0c1c3a', textColor: '#cbd5e1' },
  { id: 'seg-8', label: 'No Win', isWin: false, fillColor: '#172554', textColor: '#cbd5e1' },
  { id: 'seg-9', label: 'Grand Mystery', isWin: true, fillColor: '#dc2626', textColor: '#ffffff' },
];

export interface SpinCoinQuote {
  amountUsd: number;
  baseCoins: number;
  bonusPercent: number;
  bonusCoins: number;
  totalCoins: number;
  spinsUnlocked: number;
  remainderCoins: number;
  costPerSpinUsd: number;
}

export function calculateSpinCoinQuote(rawUsd: number): SpinCoinQuote {
  const safeUsd = Number.isFinite(rawUsd) ? Math.max(10, Math.min(10000, Math.floor(rawUsd))) : 20;
  const baseCoins = safeUsd; // $1.00 USD = 1 Base Spin Coin
  const bonusPercent =
    safeUsd >= 250 ? 40 : safeUsd >= 100 ? 30 : safeUsd >= 50 ? 20 : 0;
  const bonusCoins = Math.floor((baseCoins * bonusPercent) / 100);
  const totalCoins = baseCoins + bonusCoins;
  const spinsUnlocked = Math.floor(totalCoins / SPIN_COST_COINS);
  const remainderCoins = totalCoins % SPIN_COST_COINS;
  const costPerSpinUsd = spinsUnlocked > 0 ? Math.round((safeUsd / spinsUnlocked) * 100) / 100 : safeUsd;

  return {
    amountUsd: safeUsd,
    baseCoins,
    bonusPercent,
    bonusCoins,
    totalCoins,
    spinsUnlocked,
    remainderCoins,
    costPerSpinUsd,
  };
}

const SPIN_COIN_PACKS = [
  { usd: 20, title: 'Starter Pack', badge: '2 Spins' },
  { usd: 50, title: 'Holiday Standard', badge: '+20% Bonus · 6 Spins' },
  { usd: 100, title: 'Festive Plus', badge: '+30% Bonus · 13 Spins' },
  { usd: 250, title: 'Executive Pack', badge: '+40% Bonus · 35 Spins' },
];

function pickWeightedHiddenGift(): HiddenChristmasGift {
  const totalWeight = HIDDEN_GIFTS_POOL.reduce((sum, item) => sum + item.dropWeight, 0);
  let roll = Math.random() * totalWeight;
  for (const item of HIDDEN_GIFTS_POOL) {
    roll -= item.dropWeight;
    if (roll <= 0) return item;
  }
  return HIDDEN_GIFTS_POOL[0];
}

function playFestiveChime(enabled: boolean, tone: 'spin' | 'win' | 'miss') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      tone === 'spin'
        ? [523.25, 659.25]
        : tone === 'win'
        ? [523.25, 659.25, 783.99, 1046.5]
        : [392.0, 329.63];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = tone === 'miss' ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + i * 0.09;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
  } catch {
    // Optional sound feedback
  }
}

type VaultView = 'spin' | 'recharge' | 'won_gifts';

interface ChristmasGiftSectionProps {
  currentUser: MemberAccountSnapshot | null;
  freeSpinsRemaining: number;
  spinCoinBalance: number;
  spinCoinRecharges: SpinCoinRechargeRequest[];
  claimedGifts: ChristmasGiftClaim[];
  adminPaymentAccounts: AdminPaymentAccounts;
  paymentAccountRequests?: PaymentAccountRequest[];
  soundEnabled?: boolean;
  onSpendCoinsForSpin: (coinCost: number) => boolean;
  onSubmitCoinRecharge: (request: SpinCoinRechargeRequest) => void;
  onRequestPaymentAccount?: (payload: {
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
  }) => PaymentAccountRequest;
  onClaimGift: (claim: ChristmasGiftClaim) => void;
  onOpenInbox: () => void;
}

export const ChristmasGiftSection: React.FC<ChristmasGiftSectionProps> = ({
  currentUser,
  freeSpinsRemaining,
  spinCoinBalance,
  spinCoinRecharges,
  claimedGifts,
  adminPaymentAccounts,
  paymentAccountRequests = [],
  soundEnabled = true,
  onSpendCoinsForSpin,
  onSubmitCoinRecharge,
  onRequestPaymentAccount,
  onClaimGift,
  onOpenInbox,
}) => {
  const [activeView, setActiveView] = useState<VaultView>('spin');
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [spinCount, setSpinCount] = useState<number>(0);
  const [lastOutcome, setLastOutcome] = useState<'idle' | 'won' | 'no_win'>('idle');
  const [lastSpinSlotLabel, setLastSpinSlotLabel] = useState<string>('');
  const [wonGift, setWonGift] = useState<HiddenChristmasGift | null>(null);
  const [isWinModalOpen, setIsWinModalOpen] = useState<boolean>(false);
  const [spinError, setSpinError] = useState<string | null>(null);
  const [recentClaim, setRecentClaim] = useState<ChristmasGiftClaim | null>(null);

  // Spin Coin Recharge state (Official Wallet requested on Telegram or Gift Card ONLY)
  const [rechargeUsdInput, setRechargeUsdInput] = useState<string>('50');
  const [fundingMethod, setFundingMethod] = useState<'site_wallet' | 'gift_card'>('site_wallet');
  const enabledWallets = mergeCompanyWallets(adminPaymentAccounts?.companyWallets).filter(
    (w) => w.enabled
  );
  const [selectedWalletSymbol, setSelectedWalletSymbol] = useState<OfficialWalletSymbol>(
    enabledWallets[0]?.symbol || 'BTC'
  );
  const [walletTxReference, setWalletTxReference] = useState<string>('');

  // Gift Card funding state
  const [giftCardBrandId, setGiftCardBrandId] = useState<string>('apple');
  const [giftCardFormat, setGiftCardFormat] = useState<'physical' | 'ecode'>('physical');
  const [giftCardValueUsd, setGiftCardValueUsd] = useState<string>('50');
  const [giftCardCode, setGiftCardCode] = useState<string>('');
  const [giftCardPhotos, setGiftCardPhotos] = useState<GiftCardPhotoUpload[]>([]);

  const [buyerName, setBuyerName] = useState<string>(currentUser?.displayName || '');
  const [buyerEmail, setBuyerEmail] = useState<string>(currentUser?.email || '');
  const [rechargeError, setRechargeError] = useState<string | null>(null);
  const [submittedRechargeBanner, setSubmittedRechargeBanner] =
    useState<SpinCoinRechargeRequest | null>(null);

  const wheelGroupRef = useRef<SVGGElement | null>(null);
  const currentAngleRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const resultPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (currentUser?.displayName && !buyerName) {
      setBuyerName(currentUser.displayName);
    }
    if (currentUser?.email && !buyerEmail) {
      setBuyerEmail(currentUser.email);
    }
  }, [currentUser]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current !== null) {
        window.cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  const paidSpinsRemaining = Math.floor(spinCoinBalance / SPIN_COST_COINS);
  const spinsRemaining = freeSpinsRemaining + paidSpinsRemaining;
  const canSpinNow = spinsRemaining > 0;
  const parsedRechargeUsd = Number(rechargeUsdInput);
  const coinQuote = calculateSpinCoinQuote(
    Number.isFinite(parsedRechargeUsd) && parsedRechargeUsd >= 10 ? parsedRechargeUsd : 10
  );
  const isCustomAmountValid =
    Number.isFinite(parsedRechargeUsd) && parsedRechargeUsd >= 10 && parsedRechargeUsd <= 10000;

  const activeWallet =
    enabledWallets.find((w) => w.symbol === selectedWalletSymbol) || enabledWallets[0];

  const segmentAngle = 360 / WHEEL_SEGMENTS.length;

  const handleStepRechargeUsd = (delta: number) => {
    const curr = Number.isFinite(parsedRechargeUsd) ? Math.floor(parsedRechargeUsd) : 20;
    const next = Math.max(10, Math.min(10000, curr + delta));
    setRechargeUsdInput(String(next));
    setRechargeError(null);
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setSpinError(null);

    if (!canSpinNow) {
      setSpinError(
        `Your 3 free welcome spins are finished and you need ${SPIN_COST_COINS} Spin Coins per extra spin. Please buy Spin Coins below using a Site Management Wallet Request or Gift Card.`
      );
      setActiveView('recharge');
      return;
    }

    const spent = onSpendCoinsForSpin(SPIN_COST_COINS);
    if (!spent) {
      setSpinError(`Your 3 free spins are used. Buy at least ${SPIN_COST_COINS} Spin Coins to continue.`);
      return;
    }

    setIsSpinning(true);
    setRecentClaim(null);
    setWonGift(null);
    setIsWinModalOpen(false);
    setLastOutcome('idle');
    playFestiveChime(soundEnabled, 'spin');

    // Determine outcome: Not all the time should someone win (~34% win rate)
    const isWinRoll = Math.random() < WIN_PROBABILITY;
    const matchingSegments = WHEEL_SEGMENTS.map((seg, index) => ({ seg, index })).filter(
      (entry) => entry.seg.isWin === isWinRoll
    );
    const chosenEntry =
      matchingSegments[Math.floor(Math.random() * matchingSegments.length)] ||
      { seg: WHEEL_SEGMENTS[1], index: 1 };

    const selectedHiddenGift = isWinRoll ? pickWeightedHiddenGift() : null;

    const startAngle = currentAngleRef.current;
    const targetSegmentCenter = chosenEntry.index * segmentAngle + segmentAngle / 2;
    const jitter = (Math.random() - 0.5) * (segmentAngle * 0.4);
    const desiredMod = (360 - ((targetSegmentCenter + jitter) % 360) + 360) % 360;
    const currentMod = ((startAngle % 360) + 360) % 360;
    const deltaAngle = (desiredMod - currentMod + 360) % 360;
    const extraSpins = 5 * 360;
    const targetAngle = startAngle + extraSpins + deltaAngle;

    setSpinCount((prev) => prev + 1);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const durationMs = prefersReducedMotion ? 220 : 3800;
    const startTime = performance.now();

    const finishSpin = () => {
      currentAngleRef.current = targetAngle;
      if (wheelGroupRef.current) {
        wheelGroupRef.current.setAttribute('transform', `rotate(${targetAngle} 200 200)`);
      }
      setIsSpinning(false);
      setLastSpinSlotLabel(chosenEntry.seg.label);

      if (isWinRoll && selectedHiddenGift) {
        setLastOutcome('won');
        setWonGift(selectedHiddenGift);
        setIsWinModalOpen(true);
        playFestiveChime(soundEnabled, 'win');
      } else {
        setLastOutcome('no_win');
        setWonGift(null);
        setIsWinModalOpen(false);
        playFestiveChime(soundEnabled, 'miss');
      }
    };

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 5);
      const angle = startAngle + (targetAngle - startAngle) * eased;
      currentAngleRef.current = angle;
      if (wheelGroupRef.current) {
        wheelGroupRef.current.setAttribute('transform', `rotate(${angle} 200 200)`);
      }
      if (t < 1) {
        animFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
        finishSpin();
      }
    };

    if (animFrameRef.current !== null) {
      window.cancelAnimationFrame(animFrameRef.current);
    }
    animFrameRef.current = window.requestAnimationFrame(tick);
  };

  const handleClaimFromModal = (newClaim: ChristmasGiftClaim) => {
    onClaimGift(newClaim);
    setRecentClaim(newClaim);
    setWonGift(null);
    setLastOutcome('idle');
    setIsWinModalOpen(false);
  };

  const handleSubmitRecharge = (e: React.FormEvent) => {
    e.preventDefault();
    setRechargeError(null);

    if (!isCustomAmountValid) {
      setRechargeError('Please enter a valid recharge amount between $10 and $10,000 USD.');
      return;
    }

    const cleanName = buyerName.trim();
    const cleanEmail = buyerEmail.trim();
    if (cleanName.length < 2) {
      setRechargeError('Please enter your full name so we can credit your Spin Coins.');
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setRechargeError('Please enter a valid email address.');
      return;
    }

    const now = new Date();
    const requestId = `COIN-${now.getTime().toString().slice(-6)}`;
    const dateStr = now.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    if (fundingMethod === 'site_wallet') {
      if (!activeWallet) {
        setRechargeError('No wallet asset is currently active. Please use Gift Card.');
        return;
      }
      const cleanTx = walletTxReference.trim();
      if (cleanTx.length < 6) {
        setRechargeError(
          'Please paste your payment Transaction ID or reference (at least 6 characters) after requesting a wallet address from the Site Management Table and sending payment.'
        );
        return;
      }

      const req: SpinCoinRechargeRequest = {
        requestId,
        fanName: cleanName,
        fanEmail: cleanEmail,
        amountUsd: coinQuote.amountUsd,
        baseCoins: coinQuote.baseCoins,
        bonusCoins: coinQuote.bonusCoins,
        bonusPercent: coinQuote.bonusPercent,
        totalCoins: coinQuote.totalCoins,
        spinsUnlocked: coinQuote.spinsUnlocked,
        fundingMethod: 'site_wallet',
        walletSymbol: activeWallet.symbol,
        walletName: activeWallet.name,
        walletNetwork: activeWallet.network,
        walletAddress: 'Requested via Site Management Table',
        walletTxReference: cleanTx,
        status: 'pending_admin_approval',
        submittedAt: now.toISOString(),
        dateStr,
      };

      onSubmitCoinRecharge(req);
      setSubmittedRechargeBanner(req);
      setWalletTxReference('');
      return;
    }

    // Gift card validation
    const selectedBrand =
      ACCEPTED_GIFT_CARD_TYPES.find((b) => b.id === giftCardBrandId) ||
      ACCEPTED_GIFT_CARD_TYPES[0];
    const parsedCardValue = Number(giftCardValueUsd);
    const cleanCode = giftCardCode.trim();

    if (!Number.isFinite(parsedCardValue) || parsedCardValue < coinQuote.amountUsd) {
      setRechargeError(
        `Your gift card face value ($${
          Number.isFinite(parsedCardValue) ? parsedCardValue : 0
        }) must be at least $${coinQuote.amountUsd} USD to fund ${coinQuote.totalCoins} Spin Coins.`
      );
      return;
    }
    if (cleanCode.length < 4 && giftCardPhotos.length === 0) {
      setRechargeError(
        'Please enter the Gift Card PIN / claim code OR upload a clear photo of your Gift Card.'
      );
      return;
    }

    const req: SpinCoinRechargeRequest = {
      requestId,
      fanName: cleanName,
      fanEmail: cleanEmail,
      amountUsd: coinQuote.amountUsd,
      baseCoins: coinQuote.baseCoins,
      bonusCoins: coinQuote.bonusCoins,
      bonusPercent: coinQuote.bonusPercent,
      totalCoins: coinQuote.totalCoins,
      spinsUnlocked: coinQuote.spinsUnlocked,
      fundingMethod: 'gift_card',
      giftCardType: selectedBrand.name,
      giftCardFormat,
      giftCardFaceValue: parsedCardValue,
      giftCardCodeLast4: cleanCode.length >= 4 ? cleanCode.slice(-4).toUpperCase() : undefined,
      giftCardFullCode: cleanCode || undefined,
      giftCardPhotos: giftCardPhotos.length > 0 ? giftCardPhotos : undefined,
      status: 'pending_admin_approval',
      submittedAt: now.toISOString(),
      dateStr,
    };

    onSubmitCoinRecharge(req);
    setSubmittedRechargeBanner(req);
    setGiftCardCode('');
    setGiftCardPhotos([]);
  };

  // SVG wheel geometry helpers
  const wheelRadius = 190;
  const wheelCenter = 200;
  const polarToCartesian = (cx: number, cy: number, r: number, angleDeg: number) => {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  };

  const buildSlicePath = (index: number) => {
    const startAngle = index * segmentAngle;
    const endAngle = startAngle + segmentAngle;
    const start = polarToCartesian(wheelCenter, wheelCenter, wheelRadius, endAngle);
    const end = polarToCartesian(wheelCenter, wheelCenter, wheelRadius, startAngle);
    const largeArc = segmentAngle > 180 ? 1 : 0;
    return `M ${wheelCenter} ${wheelCenter} L ${start.x} ${start.y} A ${wheelRadius} ${wheelRadius} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
  };

  const pendingRechargesCount = spinCoinRecharges.filter(
    (r) => r.status === 'pending_admin_approval'
  ).length;

  return (
    <section
      id="christmas-gift-vault"
      className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8"
    >
      {/* HERO CHRISTMAS MYSTERY VAULT BANNER */}
      <div className="rounded-3xl bg-[#071226] border border-red-500/50 overflow-hidden shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-amber-200">
                <Lock className="w-4 h-4 text-red-400" />
                <span>Sealed Christmas Mystery Vault</span>
                <span aria-hidden="true">·</span>
                <span className="text-blue-200">Easy 3-Step Guide</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight max-w-2xl">
                Christmas Fan Gift Wheel
              </h1>

              <p className="text-base sm:text-lg text-slate-100 leading-relaxed max-w-2xl">
                Every gift inside the holiday vault stays <strong>completely hidden</strong> until
                your spin lands on a winning Mystery slot. Not every spin wins—when you win, your
                surprise prize opens right on screen.
              </p>

              {/* Simple 1-2-3 Older Fan Guide Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="p-3.5 rounded-2xl bg-[#0b1b3a] border border-blue-700/60">
                  <div className="text-xs font-bold text-amber-300">STEP 1</div>
                  <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                    3 Free Spins First
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                    Try 3 free spins before buying coins.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0b1b3a] border border-blue-700/60">
                  <div className="text-xs font-bold text-amber-300">STEP 2</div>
                  <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                    Spin the Wheel
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                    Gifts open only on a winning spin.
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#0b1b3a] border border-blue-700/60">
                  <div className="text-xs font-bold text-amber-300">STEP 3</div>
                  <div className="text-sm sm:text-base font-bold text-white mt-0.5">
                    Buy Coins Anytime
                  </div>
                  <p className="text-xs sm:text-sm text-slate-200 mt-0.5">
                    10 Coins = 1 Spin via Site Management Wallet or Gift Card.
                  </p>
                </div>
              </div>
            </div>

            {/* Balance & Primary Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#040a18] border border-amber-400/50">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-red-600 flex items-center justify-center text-[#040a18] shrink-0 shadow">
                  <Coins className="w-7 h-7" />
                </div>
                <div>
                  <div className="text-xs sm:text-sm font-semibold text-amber-200">
                    Your Spins &amp; Coin Balance
                  </div>
                  <div className="font-display text-2xl sm:text-3xl font-black text-white tabular-nums">
                    {freeSpinsRemaining > 0
                      ? `${freeSpinsRemaining} Free ${freeSpinsRemaining === 1 ? 'Spin' : 'Spins'} Left`
                      : `${spinCoinBalance} Spin Coins`}
                    <span className="block sm:inline sm:ml-2 text-sm sm:text-base font-semibold text-blue-200">
                      {freeSpinsRemaining > 0
                        ? `· ${spinCoinBalance} Purchased Coins (${spinsRemaining} Total Spins)`
                        : `(${paidSpinsRemaining} ${paidSpinsRemaining === 1 ? 'Spin' : 'Spins'} Ready)`}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setActiveView('recharge')}
                  className="min-h-[52px] px-5 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 hover:brightness-110 text-white font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer shadow-lg whitespace-nowrap"
                >
                  <Plus className="w-5 h-5" />
                  <span>Buy Spin Coins</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenInbox}
                  className="min-h-[52px] px-4 py-3 rounded-xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-600/70 text-white font-bold text-sm sm:text-base flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <HelpCircle className="w-5 h-5 text-blue-300" />
                  <span>Need Help?</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[260px] lg:min-h-full bg-[#040a18]">
            <img
              src={normalizePhotoSrc(christmasShowcaseImg)}
              alt="Sealed Official Christmas Mystery Gift Box"
              loading="eager"
              decoding="async"
              referrerPolicy="no-referrer"
              onError={(e) => handleImageFallback(e)}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#071226] via-[#071226]/30 to-transparent lg:bg-gradient-to-r lg:from-[#071226]/75 lg:via-transparent lg:to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs sm:text-sm font-mono text-amber-100">
              <span className="font-bold">All Gifts Sealed Until Win</span>
              <span className="tabular-nums font-bold">
                {claimedGifts.length} Won &amp; Claimed
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* LARGE SENIOR-FRIENDLY 3-SECTION NAVIGATION BAR */}
      <div
        role="tablist"
        aria-label="Christmas Gift Vault Navigation"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-2.5 rounded-2xl bg-[#050d21] border border-blue-800/70"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'spin'}
          onClick={() => setActiveView('spin')}
          className={`min-h-[58px] px-5 py-3 rounded-xl font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer transition-all ${
            activeView === 'spin'
              ? 'bg-gradient-to-r from-red-600 to-blue-700 text-white shadow-lg border border-amber-300/50'
              : 'bg-[#08152e] text-slate-200 hover:text-white hover:bg-blue-950/60 border border-blue-900/60'
          }`}
        >
          <RotateCw className="w-5 h-5 shrink-0" />
          <span>1. Spin the Wheel</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'recharge'}
          onClick={() => setActiveView('recharge')}
          className={`min-h-[58px] px-5 py-3 rounded-xl font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer transition-all ${
            activeView === 'recharge'
              ? 'bg-gradient-to-r from-amber-500 to-red-600 text-white shadow-lg border border-amber-200/60'
              : 'bg-[#08152e] text-slate-200 hover:text-white hover:bg-blue-950/60 border border-blue-900/60'
          }`}
        >
          <Coins className="w-5 h-5 shrink-0" />
          <span>
            2. Buy Spin Coins{pendingRechargesCount > 0 ? ` (${pendingRechargesCount} Pending)` : ''}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'won_gifts'}
          onClick={() => setActiveView('won_gifts')}
          className={`min-h-[58px] px-5 py-3 rounded-xl font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer transition-all ${
            activeView === 'won_gifts'
              ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white shadow-lg border border-blue-300/50'
              : 'bg-[#08152e] text-slate-200 hover:text-white hover:bg-blue-950/60 border border-blue-900/60'
          }`}
        >
          <Gift className="w-5 h-5 shrink-0" />
          <span>3. Won Gifts ({claimedGifts.length})</span>
        </button>
      </div>

      {/* VIEW 1: SPIN THE WHEEL ARENA (GIFTS HIDDEN UNTIL WON) */}
      {activeView === 'spin' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Mystery Wheel */}
          <div className="lg:col-span-7 rounded-3xl bg-[#071226] border border-blue-800/70 p-5 sm:p-8 flex flex-col items-center gap-6 shadow-xl">
            <div className="w-full flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                  Holiday Mystery Wheel
                </h2>
                <p className="text-sm sm:text-base text-slate-200 mt-0.5">
                  {freeSpinsRemaining > 0 ? (
                    <>
                      You have <strong>{freeSpinsRemaining} free welcome {freeSpinsRemaining === 1 ? 'spin' : 'spins'}</strong>{' '}
                      remaining before needing to buy Spin Coins ({SPIN_COST_COINS} coins/spin after).
                    </>
                  ) : (
                    <>
                      Each spin uses <strong>{SPIN_COST_COINS} Spin Coins</strong>. Only winning
                      slots reveal a hidden gift.
                    </>
                  )}
                </p>
              </div>
              <div className="text-sm font-mono text-amber-200 tabular-nums">
                Spins Left: <strong className="text-white text-base">{spinsRemaining}</strong>
                {soundEnabled && (
                  <span className="ml-3 inline-flex items-center gap-1 text-blue-200">
                    <Volume2 className="w-4 h-4" />
                    <span>Sound On</span>
                  </span>
                )}
              </div>
            </div>

            {spinError && (
              <div className="w-full p-4 rounded-2xl bg-red-950/80 border border-red-400/70 text-sm sm:text-base text-red-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <AlertCircle className="w-5 h-5 text-red-300 shrink-0" />
                  <span>{spinError}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('recharge')}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#040a18] font-bold text-sm cursor-pointer"
                >
                  Buy Spin Coins Now
                </button>
              </div>
            )}

            {/* Wheel SVG */}
            <div className="relative w-full max-w-[420px] aspect-square flex items-center justify-center my-1">
              <div
                aria-hidden="true"
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
              >
                <div className="w-0 h-0 border-l-[15px] border-l-transparent border-r-[15px] border-r-transparent border-t-[28px] border-t-amber-300 drop-shadow-[0_4px_10px_rgba(251,191,36,0.8)]" />
              </div>

              <div className="w-full h-full rounded-full shadow-[0_0_50px_rgba(220,38,38,0.28)]">
                <svg viewBox="0 0 400 400" className="w-full h-full overflow-visible">
                  <g ref={wheelGroupRef} transform="rotate(0 200 200)">
                    <circle
                      cx={wheelCenter}
                      cy={wheelCenter}
                      r={196}
                      fill="#040a18"
                      stroke="#fbbf24"
                      strokeWidth="6"
                    />

                    {WHEEL_SEGMENTS.map((seg, index) => {
                      const midAngle = index * segmentAngle + segmentAngle / 2;
                      return (
                        <g key={seg.id}>
                          <path
                            d={buildSlicePath(index)}
                            fill={seg.fillColor}
                            stroke="#fbbf24"
                            strokeWidth="1.5"
                          />
                          <g
                            transform={`translate(${wheelCenter}, ${wheelCenter}) rotate(${midAngle})`}
                          >
                            <text
                              x="0"
                              y="-116"
                              textAnchor="middle"
                              fill={seg.textColor}
                              fontSize="12"
                              fontWeight="700"
                              fontFamily="Plus Jakarta Sans, sans-serif"
                              transform="rotate(-90 0 -116)"
                            >
                              {seg.label}
                            </text>
                          </g>
                        </g>
                      );
                    })}

                    {WHEEL_SEGMENTS.map((seg, idx) => {
                      const pegPos = polarToCartesian(
                        wheelCenter,
                        wheelCenter,
                        191,
                        idx * segmentAngle
                      );
                      return (
                        <circle
                          key={`peg-${seg.id}`}
                          cx={pegPos.x}
                          cy={pegPos.y}
                          r="4"
                          fill="#fef08a"
                        />
                      );
                    })}
                  </g>
                </svg>
              </div>

              {/* Center Big Tap Button */}
              <button
                type="button"
                onClick={handleSpinWheel}
                disabled={isSpinning}
                className="absolute z-20 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 hover:brightness-110 disabled:opacity-80 border-4 border-[#040a18] shadow-2xl flex flex-col items-center justify-center text-[#040a18] font-display font-black text-base cursor-pointer transition-transform active:scale-95"
                aria-label="Spin the Christmas Mystery Wheel"
              >
                <Gift className="w-6 h-6 mb-0.5" />
                <span>{isSpinning ? 'SPIN...' : 'SPIN'}</span>
              </button>
            </div>

            {/* Big Senior-Friendly Action Buttons Below Wheel */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full">
              {canSpinNow ? (
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  disabled={isSpinning}
                  className="flex-1 min-h-[56px] px-7 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 disabled:opacity-70 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
                >
                  <RotateCw className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
                  <span>
                    {isSpinning
                      ? 'Spinning the Wheel...'
                      : freeSpinsRemaining > 0
                      ? `Tap Here to Spin (Free Spin · ${freeSpinsRemaining} of 3 Left)`
                      : `Tap Here to Spin (Uses ${SPIN_COST_COINS} Coins)`}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveView('recharge')}
                  className="flex-1 min-h-[56px] px-7 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
                >
                  <Coins className="w-5 h-5" />
                  <span>3 Free Spins Used — Tap to Buy Spin Coins</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveView('recharge')}
                className="min-h-[56px] px-5 py-3.5 rounded-2xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-600/70 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <Plus className="w-5 h-5 text-amber-300" />
                <span>Add Spin Coins</span>
              </button>
            </div>
          </div>

          {/* Right: Outcome Panel (Strictly Hides Gifts Until Won) */}
          <div
            ref={resultPanelRef}
            className="lg:col-span-5 rounded-3xl bg-[#071226] border border-blue-800/70 p-6 sm:p-7 space-y-5 shadow-xl"
          >
            {recentClaim ? (
              <div className="space-y-5 animate-fadeIn">
                <div className="plaque-christmas rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-mono uppercase tracking-wider engraved-christmas-text">
                    <span>Gift Claim Confirmed</span>
                    <CheckCircle2 className="w-5 h-5 text-amber-200" />
                  </div>
                  <h3 className="font-display text-2xl font-black text-white">
                    {recentClaim.giftTitle}
                  </h3>
                  <div className="text-sm font-mono font-bold text-amber-100 tabular-nums">
                    Voucher: {recentClaim.voucherCode}
                  </div>
                </div>

                <p className="text-base text-slate-100 leading-relaxed">
                  Your won gift has been reserved for{' '}
                  <strong className="text-white">{recentClaim.recipientName}</strong> and sent to{' '}
                  <strong className="text-white">{recentClaim.shippingAddress}</strong>. Check your
                  Messages Inbox anytime for dispatch updates.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={onOpenInbox}
                    className="min-h-[50px] px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Mail className="w-5 h-5" />
                    <span>Open Messages</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSpinWheel}
                    disabled={isSpinning}
                    className="min-h-[50px] px-4 py-3 rounded-xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-600/70 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCw className="w-5 h-5" />
                    <span>Spin Again</span>
                  </button>
                </div>
              </div>
            ) : lastOutcome === 'won' && wonGift ? (
              <div className="space-y-5 animate-fadeIn">
                <div className="p-5 rounded-2xl bg-gradient-to-br from-red-950/50 via-[#0b1b3a] to-blue-950/50 border border-amber-400/60 space-y-2">
                  <div className="text-sm font-bold text-amber-300">
                    Winning Spin Unlocked!
                  </div>
                  <h3 className="font-display text-2xl font-black text-white">
                    {wonGift.title}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-200">
                    Tap <strong>Claim Reward</strong> below to view your won gift and enter your
                    delivery details.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setIsWinModalOpen(true)}
                  className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-lg border border-amber-300/50"
                >
                  <PackageCheck className="w-6 h-6" />
                  <span>Claim Reward</span>
                </button>
              </div>
            ) : lastOutcome === 'no_win' ? (
              <div className="space-y-5 animate-fadeIn">
                <div className="p-5 rounded-2xl bg-[#0b1b3a] border border-blue-700/70 space-y-2">
                  <div className="text-sm font-bold text-blue-200">
                    Wheel Stopped On: {lastSpinSlotLabel}
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    Not a Winning Spin This Time
                  </h3>
                  <p className="text-base text-slate-200 leading-relaxed">
                    No gift was unlocked on this spin. All Christmas prizes remain sealed inside
                    the Mystery Vaults until you land on a winning slice.
                  </p>
                </div>

                <div className="space-y-3">
                  {canSpinNow ? (
                    <button
                      type="button"
                      onClick={handleSpinWheel}
                      disabled={isSpinning}
                      className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <RotateCw className="w-5 h-5" />
                      <span>
                        {freeSpinsRemaining > 0
                          ? `Try Another Free Spin (${freeSpinsRemaining} Left)`
                          : `Try Another Spin (${SPIN_COST_COINS} Coins)`}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveView('recharge')}
                      className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-red-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      <Coins className="w-5 h-5" />
                      <span>3 Free Spins Used — Buy Spin Coins</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#0b1b3a] border border-amber-400/50 flex items-center justify-center text-amber-300">
                  <Lock className="w-7 h-7" />
                </div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Hidden Mystery Gifts Inside
                </h3>
                <p className="text-base text-slate-200 leading-relaxed">
                  To keep the Christmas giveaway fair and exciting, all prizes are hidden and
                  sealed. You will only see a gift after your wheel lands on a winning Mystery slot.
                </p>

                <ul className="space-y-3 text-base text-slate-100">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Every fan gets <strong>3 Free Spins</strong> before needing to buy Spin Coins.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      After your 3 free spins, each extra spin uses{' '}
                      <strong>{SPIN_COST_COINS} Spin Coins</strong>.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      Spin Coins are funded exclusively via <strong>Site Management Wallet Request</strong> or{' '}
                      <strong>Gift Card</strong>.
                    </span>
                  </li>
                </ul>

                <div className="pt-2 space-y-2.5">
                  <div className="text-xs font-mono text-slate-300 tabular-nums">
                    Spins completed this visit: {spinCount}
                  </div>
                  <button
                    type="button"
                    onClick={handleSpinWheel}
                    disabled={isSpinning}
                    className="w-full min-h-[54px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <RotateCw className="w-5 h-5" />
                    <span>
                      {freeSpinsRemaining > 0
                        ? `Start Free Spin (${freeSpinsRemaining} of 3 Left)`
                        : canSpinNow
                        ? `Start Spin (${SPIN_COST_COINS} Coins)`
                        : 'Buy Spin Coins to Play'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: WELL-CALCULATED SPIN COIN RECHARGE (SITE MANAGEMENT TABLE WALLET REQUEST & GIFT CARD ONLY) */}
      {activeView === 'recharge' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Calculator & Payment Form */}
          <form
            onSubmit={handleSubmitRecharge}
            className="lg:col-span-7 rounded-3xl bg-[#071226] border border-blue-800/70 p-6 sm:p-8 space-y-7 shadow-xl"
          >
            <div className="space-y-2 border-b border-blue-900/60 pb-5">
              <div className="text-sm font-bold text-amber-300">
                Spin Coin Purchase &amp; Recharge
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Step-by-Step Spin Coin Calculator
              </h2>
              <p className="text-base text-slate-200 leading-relaxed">
                <strong>$1.00 USD = 1 Base Coin</strong>, and <strong>10 Spin Coins = 1 Spin</strong>
                . Larger packages automatically add free bonus coins. You can fund your Spin Coins{' '}
                <strong>only by requesting a wallet from our Site Management Table or using a Gift Card</strong>.
              </p>
            </div>

            {submittedRechargeBanner && (
              <div className="p-5 rounded-2xl bg-emerald-950/60 border border-emerald-400/70 space-y-2.5 animate-fadeIn">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-base">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>
                    Recharge Submitted ({submittedRechargeBanner.requestId}) ·{' '}
                    {submittedRechargeBanner.totalCoins} Spin Coins Queued
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                  Thank you, <strong>{submittedRechargeBanner.fanName}</strong>. Your{' '}
                  {submittedRechargeBanner.fundingMethod === 'site_wallet'
                    ? `${submittedRechargeBanner.walletName} payment`
                    : `${submittedRechargeBanner.giftCardType} gift card`}{' '}
                  for <strong>${formatUsd(submittedRechargeBanner.amountUsd, false)} USD</strong>{' '}
                  has been sent to management verification. Once confirmed,{' '}
                  <strong>{submittedRechargeBanner.totalCoins} Spin Coins</strong> (
                  {submittedRechargeBanner.spinsUnlocked} spins) will be added automatically to your
                  balance.
                </p>
                <button
                  type="button"
                  onClick={onOpenInbox}
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold inline-flex items-center gap-2 cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  <span>View Receipt in Messages</span>
                </button>
              </div>
            )}

            {/* STEP 1: PICK AMOUNT */}
            <div className="space-y-4">
              <div className="text-base sm:text-lg font-bold text-white">
                Step 1: Choose How Much to Recharge
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SPIN_COIN_PACKS.map((pack) => {
                  const quote = calculateSpinCoinQuote(pack.usd);
                  const active = Math.floor(parsedRechargeUsd) === pack.usd;
                  return (
                    <button
                      key={pack.usd}
                      type="button"
                      onClick={() => {
                        setRechargeUsdInput(String(pack.usd));
                        setGiftCardValueUsd(String(pack.usd));
                        setRechargeError(null);
                      }}
                      className={`p-3.5 rounded-2xl text-left transition-all cursor-pointer border ${
                        active
                          ? 'bg-gradient-to-br from-amber-500/25 to-red-600/25 border-amber-400 shadow-md'
                          : 'bg-[#040a18] border-blue-800/70 hover:border-blue-500'
                      }`}
                    >
                      <div className="font-display text-xl font-black text-white tabular-nums">
                        ${pack.usd}
                      </div>
                      <div className="text-sm font-bold text-amber-300 tabular-nums mt-0.5">
                        {quote.totalCoins} Coins
                      </div>
                      <div className="text-xs text-slate-200 mt-1">{pack.badge}</div>
                    </button>
                  );
                })}
              </div>

              {/* Large +/- Stepper & Custom USD Box for Older Fans */}
              <div className="p-4 rounded-2xl bg-[#040a18] border border-blue-800/70 space-y-2">
                <label
                  htmlFor="spin-coin-usd-input"
                  className="block text-sm font-semibold text-slate-200"
                >
                  Or Adjust Exact Amount in USD ($10 minimum)
                </label>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleStepRechargeUsd(-10)}
                    aria-label="Decrease recharge amount by $10"
                    className="min-w-[52px] min-h-[52px] rounded-xl bg-[#0b1b3a] hover:bg-blue-900/70 border border-blue-600/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-5 h-5" />
                  </button>
                  <div className="relative flex-1">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-amber-300">
                      $
                    </span>
                    <input
                      id="spin-coin-usd-input"
                      type="number"
                      min={10}
                      max={10000}
                      step={1}
                      value={rechargeUsdInput}
                      onChange={(e) => {
                        setRechargeUsdInput(e.target.value);
                        setRechargeError(null);
                      }}
                      className="w-full min-h-[52px] pl-9 pr-16 py-2.5 rounded-xl bg-[#08152e] border border-blue-700 text-xl font-mono font-bold tabular-nums text-white"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-300">
                      USD
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleStepRechargeUsd(10)}
                    aria-label="Increase recharge amount by $10"
                    className="min-w-[52px] min-h-[52px] rounded-xl bg-[#0b1b3a] hover:bg-blue-900/70 border border-blue-600/70 text-white flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* STEP 2: FUNDING METHOD (SITE MANAGEMENT WALLET REQUEST OR GIFT CARD ONLY) */}
            <div className="space-y-4">
              <div className="text-base sm:text-lg font-bold text-white">
                Step 2: Choose Payment Method (Site Wallet Request or Gift Card)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setFundingMethod('site_wallet');
                    setRechargeError(null);
                  }}
                  className={`min-h-[60px] p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                    fundingMethod === 'site_wallet'
                      ? 'bg-gradient-to-r from-blue-600/30 to-indigo-700/30 border-blue-400 text-white shadow-md'
                      : 'bg-[#040a18] border-blue-800/70 text-slate-200 hover:border-blue-500'
                  }`}
                >
                  <Wallet className="w-6 h-6 text-amber-300 shrink-0" />
                  <div>
                    <div className="font-bold text-base">Official Wallet (In-Site Request)</div>
                    <div className="text-xs text-slate-300">
                      Request wallet from Site Management Table
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setFundingMethod('gift_card');
                    setRechargeError(null);
                  }}
                  className={`min-h-[60px] p-4 rounded-2xl border text-left flex items-center gap-3 cursor-pointer transition-all ${
                    fundingMethod === 'gift_card'
                      ? 'bg-gradient-to-r from-amber-600/30 to-red-700/30 border-amber-400 text-white shadow-md'
                      : 'bg-[#040a18] border-blue-800/70 text-slate-200 hover:border-blue-500'
                  }`}
                >
                  <CreditCard className="w-6 h-6 text-amber-300 shrink-0" />
                  <div>
                    <div className="font-bold text-base">Gift Card</div>
                    <div className="text-xs text-slate-300">
                      Upload card photo or enter claim PIN
                    </div>
                  </div>
                </button>
              </div>

              {/* Request Official Wallet Address from Site Management Table (Inside Site Only) */}
              {fundingMethod === 'site_wallet' && activeWallet && (() => {
                const issuedWalletReq = paymentAccountRequests.find(
                  (r) =>
                    r.paymentMethod === 'crypto' &&
                    r.requestCategory === 'spin_coins' &&
                    r.status === 'issued' &&
                    r.issuedAccountDetails
                );
                const pendingWalletReq = paymentAccountRequests.find(
                  (r) =>
                    r.paymentMethod === 'crypto' &&
                    r.requestCategory === 'spin_coins' &&
                    r.status === 'pending_admin'
                );

                return (
                <div className="p-5 rounded-2xl bg-[#040a18] border border-blue-700/70 space-y-4">
                  <div className="space-y-2">
                    <div className="text-sm font-bold text-white">
                      Select Which Coin You Want to Use:
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {enabledWallets.map((w) => (
                        <button
                          key={w.symbol}
                          type="button"
                          onClick={() => setSelectedWalletSymbol(w.symbol)}
                          className={`min-h-[42px] px-3.5 py-2 rounded-xl text-sm font-bold cursor-pointer transition-colors ${
                            w.symbol === activeWallet.symbol
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#0b1b3a] text-slate-200 hover:text-white border border-blue-800/70'
                          }`}
                        >
                          {w.symbol}
                        </button>
                      ))}
                    </div>
                  </div>

                  {issuedWalletReq?.issuedAccountDetails ? (
                    <div className="p-4 sm:p-5 rounded-xl bg-[#08152e] border border-emerald-400/60 space-y-2.5">
                      <div className="flex items-center gap-2 text-sm font-bold text-emerald-300">
                        <ShieldCheck className="w-5 h-5" />
                        <span>Site Management Table Issued Wallet ({activeWallet.symbol})</span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#040a18] border border-emerald-500/40 font-mono text-sm text-emerald-200 break-all whitespace-pre-wrap select-all">
                        {issuedWalletReq.issuedAccountDetails}
                      </div>
                    </div>
                  ) : pendingWalletReq ? (
                    <div className="p-4 sm:p-5 rounded-xl bg-[#08152e] border border-blue-500/60 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <span className="font-bold text-white flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-300" />
                          <span>Wallet Request Sent to Site Management Table</span>
                        </span>
                        <span className="font-mono text-xs text-blue-200">
                          {pendingWalletReq.id}
                        </span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed">
                        Your request for a verified <strong>{activeWallet.symbol}</strong> wallet
                        address has been sent to the <strong>Elon Musk Official Management Table</strong>.
                        Once issued, the wallet address appears here and in your In-App Messages Inbox.
                      </p>
                      <button
                        type="button"
                        onClick={onOpenInbox}
                        className="min-h-[46px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                      >
                        <Mail className="w-4 h-4" />
                        <span>Open Messages Inbox</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 sm:p-5 rounded-xl bg-[#08152e] border border-blue-500/60 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-blue-200 font-semibold">
                        <span>{activeWallet.name}</span>
                        <span>Network: {activeWallet.network}</span>
                      </div>

                      <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                        For visitor safety, wallet addresses are not shown publicly on this site.
                        Request your <strong className="text-white">{activeWallet.symbol}</strong> wallet
                        address directly inside the site from the{' '}
                        <strong className="text-white">Elon Musk Official Management Table</strong>.
                      </p>

                      {onRequestPaymentAccount && (
                        <button
                          type="button"
                          onClick={() => {
                            onRequestPaymentAccount({
                              paymentMethod: 'crypto',
                              vehicleName: `Spin Coins (${coinQuote.totalCoins} Coins · ${activeWallet.symbol})`,
                              amountDue: coinQuote.amountUsd,
                              visitorName: buyerName.trim() || currentUser?.displayName || 'Christmas Wheel Fan',
                              visitorEmail: buyerEmail.trim() || currentUser?.email || 'fan@inapp.local',
                              note: `Spin Coin Recharge · Asset: ${activeWallet.symbol} (${activeWallet.network})`,
                              requestCategory: 'spin_coins',
                            });
                          }}
                          className="w-full min-h-[54px] px-5 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 hover:brightness-110 text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg cursor-pointer transition-all"
                        >
                          <Send className="w-5 h-5 shrink-0" />
                          <span>
                            Request {activeWallet.symbol} Wallet from Site Management Table
                          </span>
                        </button>
                      )}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="wallet-tx-ref-input"
                      className="block text-sm font-semibold text-white mb-1.5"
                    >
                      Paste Your Payment Transaction ID (TXID) *
                    </label>
                    <input
                      id="wallet-tx-ref-input"
                      type="text"
                      value={walletTxReference}
                      onChange={(e) => setWalletTxReference(e.target.value)}
                      placeholder="Paste transfer hash or confirmation ID after sending"
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#08152e] border border-blue-700 text-base text-white placeholder:text-slate-400"
                    />
                  </div>
                </div>
                );
              })()}

              {/* Gift Card Funding Box */}
              {fundingMethod === 'gift_card' && (
                <div className="space-y-3">
                  {Number.isFinite(Number(giftCardValueUsd)) &&
                    Number(giftCardValueUsd) >= 10 &&
                    Math.floor(Number(giftCardValueUsd)) !== coinQuote.amountUsd && (
                      <div className="p-3.5 rounded-xl bg-amber-950/50 border border-amber-400/60 flex flex-wrap items-center justify-between gap-2 text-sm text-amber-100">
                        <span>
                          Your card face value is <strong>${giftCardValueUsd}</strong>. Want to
                          recalculate Spin Coins for ${giftCardValueUsd}?
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setRechargeUsdInput(String(Math.floor(Number(giftCardValueUsd))))
                          }
                          className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#040a18] font-bold text-sm cursor-pointer"
                        >
                          Match Calculator to ${giftCardValueUsd}
                        </button>
                      </div>
                    )}

                  <GiftCardPaymentPanel
                    amountDueUsd={coinQuote.amountUsd}
                    selectedBrandId={giftCardBrandId}
                    onSelectBrandId={setGiftCardBrandId}
                    cardFormat={giftCardFormat}
                    onChangeCardFormat={setGiftCardFormat}
                    cardValueUsd={giftCardValueUsd}
                    onChangeCardValueUsd={setGiftCardValueUsd}
                    cardCode={giftCardCode}
                    onChangeCardCode={setGiftCardCode}
                    photos={giftCardPhotos}
                    onChangePhotos={setGiftCardPhotos}
                    adminInstructions={adminPaymentAccounts?.giftCardInstructions}
                  />
                </div>
              )}
            </div>

            {/* STEP 3: YOUR CONTACT DETAILS */}
            <div className="space-y-4">
              <div className="text-base sm:text-lg font-bold text-white">
                Step 3: Your Name &amp; Email (So We Know Who to Credit)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Type your full name"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    Your Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>
              </div>
            </div>

            {rechargeError && (
              <div className="p-4 rounded-xl bg-red-950/80 border border-red-400/70 text-sm sm:text-base font-semibold text-red-100">
                {rechargeError}
              </div>
            )}

            <button
              type="submit"
              className="w-full min-h-[58px] px-6 py-4 rounded-2xl bg-gradient-to-r from-amber-500 via-red-600 to-blue-700 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-xl"
            >
              <ShieldCheck className="w-6 h-6" />
              <span>
                Submit ${formatUsd(coinQuote.amountUsd, false)} Payment for {coinQuote.totalCoins}{' '}
                Spin Coins
              </span>
            </button>
          </form>

          {/* Right: Live Exact Calculation Receipt + Recent Recharges */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-3xl bg-[#071226] border border-amber-400/60 p-6 sm:p-7 space-y-5 shadow-xl">
              <div className="space-y-1 border-b border-blue-900/60 pb-4">
                <div className="text-sm font-bold text-amber-300">Exact Coin Math Breakdown</div>
                <h3 className="font-display text-2xl font-bold text-white">
                  What You Receive
                </h3>
              </div>

              <div className="space-y-3 text-base tabular-nums">
                <div className="flex items-center justify-between text-slate-200">
                  <span>Payment Amount</span>
                  <strong className="text-white">${formatUsd(coinQuote.amountUsd, false)} USD</strong>
                </div>
                <div className="flex items-center justify-between text-slate-200">
                  <span>Base Coins ($1 = 1 Coin)</span>
                  <strong className="text-white">{coinQuote.baseCoins} Coins</strong>
                </div>
                <div className="flex items-center justify-between text-emerald-300">
                  <span>Volume Bonus ({coinQuote.bonusPercent}%)</span>
                  <strong>+{coinQuote.bonusCoins} Coins</strong>
                </div>
                <div className="border-t border-blue-900/70 pt-3 flex items-center justify-between text-lg">
                  <span className="font-bold text-white">Total Spin Coins</span>
                  <strong className="font-display text-2xl font-black text-amber-300">
                    {coinQuote.totalCoins} Coins
                  </strong>
                </div>
                <div className="flex items-center justify-between text-blue-200">
                  <span>Wheel Spins Unlocked ({SPIN_COST_COINS} coins/spin)</span>
                  <strong className="text-white font-bold text-lg">
                    {coinQuote.spinsUnlocked} {coinQuote.spinsUnlocked === 1 ? 'Spin' : 'Spins'}
                  </strong>
                </div>
                {coinQuote.remainderCoins > 0 && (
                  <div className="flex items-center justify-between text-sm text-slate-300">
                    <span>Saved Leftover Coins</span>
                    <span>+{coinQuote.remainderCoins} Coins kept in balance</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-sm text-slate-300">
                  <span>Effective Cost Per Spin</span>
                  <span className="font-mono font-bold text-white">
                    ${coinQuote.costPerSpinUsd.toFixed(2)} / spin
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#040a18] border border-blue-800/70 text-sm text-slate-200 space-y-1.5">
                <div className="font-bold text-white">Volume Bonus Table:</div>
                <div>· $10 – $49: Base rate (1 Coin per $1)</div>
                <div>· $50 – $99: +20% Free Bonus Coins</div>
                <div>· $100 – $249: +30% Free Bonus Coins</div>
                <div>· $250+: +40% Free Bonus Coins</div>
              </div>
            </div>

            {/* Fan Recharge History */}
            <div className="rounded-3xl bg-[#071226] border border-blue-800/70 p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-white">
                  Your Coin Purchase History
                </h3>
                <span className="text-sm font-mono text-blue-200 tabular-nums">
                  {spinCoinRecharges.length}
                </span>
              </div>

              {spinCoinRecharges.length === 0 ? (
                <p className="text-sm sm:text-base text-slate-300">
                  You have not submitted any coin recharge payments yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {spinCoinRecharges.slice(0, 6).map((req) => (
                    <div
                      key={req.requestId}
                      className="p-4 rounded-2xl bg-[#040a18] border border-blue-900/70 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-mono tabular-nums">
                        <span className="font-bold text-amber-300">{req.requestId}</span>
                        <span
                          className={`font-bold ${
                            req.status === 'approved'
                              ? 'text-emerald-300'
                              : req.status === 'rejected'
                              ? 'text-red-300'
                              : 'text-blue-200'
                          }`}
                        >
                          {req.status === 'approved'
                            ? 'Approved & Credited'
                            : req.status === 'rejected'
                            ? 'Verification Needed'
                            : 'Pending Approval'}
                        </span>
                      </div>
                      <div className="text-base font-bold text-white tabular-nums">
                        ${formatUsd(req.amountUsd, false)} → {req.totalCoins} Spin Coins (
                        {req.spinsUnlocked} Spins)
                      </div>
                      <div className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0" />
                        <span>
                          {req.fundingMethod === 'site_wallet'
                            ? `Site Wallet (${req.walletSymbol})`
                            : `Gift Card (${req.giftCardType})`}{' '}
                          · {req.dateStr}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: ONLY GIFTS WON & CLAIMED (NEVER SHOWS UN-WON GIFTS) */}
      {activeView === 'won_gifts' && (
        <div className="rounded-3xl bg-[#071226] border border-blue-800/70 p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-900/60 pb-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Your Won Christmas Gifts ({claimedGifts.length})
              </h2>
              <p className="text-sm sm:text-base text-slate-200 mt-1">
                Only gifts you unlocked on a winning wheel spin appear here.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenInbox}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm sm:text-base font-bold flex items-center gap-2 cursor-pointer"
            >
              <Mail className="w-5 h-5" />
              <span>Open Messages Inbox</span>
            </button>
          </div>

          {claimedGifts.length === 0 ? (
            <div className="p-8 rounded-2xl bg-[#040a18] border border-blue-900/70 text-center space-y-4">
              <Lock className="w-10 h-10 text-amber-300 mx-auto" />
              <h3 className="font-display text-xl font-bold text-white">
                No Won Gifts Unlocked Yet
              </h3>
              <p className="text-base text-slate-200 max-w-lg mx-auto">
                All gifts remain hidden inside the Christmas Mystery Vaults until you win on the
                wheel. Go back to Step 1 and tap Spin to try your luck!
              </p>
              <button
                type="button"
                onClick={() => setActiveView('spin')}
                className="min-h-[50px] px-6 py-3 rounded-xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white font-bold text-base inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCw className="w-5 h-5" />
                <span>Go to Spin the Wheel</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {claimedGifts.map((claim) => (
                <div
                  key={claim.claimId}
                  className="p-5 rounded-2xl bg-[#040a18] border border-blue-800/70 flex items-center gap-4"
                >
                  <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#08142b] shrink-0">
                    <img
                      src={normalizePhotoSrc(claim.giftImage)}
                      alt={claim.giftTitle}
                      referrerPolicy="no-referrer"
                      onError={(e) => handleImageFallback(e)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-mono text-amber-300 tabular-nums">
                      <span className="font-bold">{claim.voucherCode}</span>
                      <span>{claim.dateStr}</span>
                    </div>
                    <div className="text-base font-bold text-white truncate">{claim.giftTitle}</div>
                    <div className="text-sm text-slate-200 truncate">
                      Recipient: {claim.recipientName}
                      {claim.sizeOrPreference ? ` · ${claim.sizeOrPreference}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Won Gift Reveal & Claim Modal (Appears ONLY after a winning spin) */}
      <ChristmasGiftWinModal
        isOpen={isWinModalOpen}
        wonGift={wonGift}
        currentUser={currentUser}
        onClose={() => setIsWinModalOpen(false)}
        onSubmitClaim={handleClaimFromModal}
      />
    </section>
  );
};
