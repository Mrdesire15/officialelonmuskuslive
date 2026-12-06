import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Gift,
  PackageCheck,
  X,
  ArrowLeft,
} from 'lucide-react';
import { ChristmasGiftClaim } from '../types';
import { MemberAccountSnapshot } from '../utils/memberAuth';
import { handleImageFallback, normalizePhotoSrc } from '../utils/photoHelper';
import { formatUsd } from '../utils/safeStorage';
import type { HiddenChristmasGift } from './ChristmasGiftSection';

interface ChristmasGiftWinModalProps {
  isOpen: boolean;
  wonGift: HiddenChristmasGift | null;
  currentUser: MemberAccountSnapshot | null;
  onClose: () => void;
  onSubmitClaim: (claim: ChristmasGiftClaim) => void;
}

export const ChristmasGiftWinModal: React.FC<ChristmasGiftWinModalProps> = ({
  isOpen,
  wonGift,
  currentUser,
  onClose,
  onSubmitClaim,
}) => {
  const [step, setStep] = useState<'reveal' | 'claim_form'>('reveal');
  const [recipientName, setRecipientName] = useState<string>(currentUser?.displayName || '');
  const [recipientEmail, setRecipientEmail] = useState<string>(currentUser?.email || '');
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [sizeOrPreference, setSizeOrPreference] = useState<string>('L / Adjustable Cap');
  const [holidayNote, setHolidayNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  // Reset modal step cleanly whenever a newly won gift opens
  useEffect(() => {
    if (isOpen && wonGift) {
      setStep('reveal');
      setFormError(null);
      if (currentUser?.displayName && !recipientName) {
        setRecipientName(currentUser.displayName);
      }
      if (currentUser?.email && !recipientEmail) {
        setRecipientEmail(currentUser.email);
      }
    }
  }, [isOpen, wonGift?.id, currentUser]);

  // Allow closing via Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  // Strictly display ONLY after a successful winning spin
  if (!isOpen || !wonGift) return null;

  const handleConfirmClaim = (e: React.FormEvent) => {
    e.preventDefault();

    const cleanName = recipientName.trim();
    const cleanEmail = recipientEmail.trim();
    const cleanAddress = shippingAddress.trim();

    if (cleanName.length < 2) {
      setFormError('Please type your full name so we can reserve your gift.');
      return;
    }
    if (!cleanEmail.includes('@') || cleanEmail.length < 5) {
      setFormError('Please type a valid email address.');
      return;
    }
    if (cleanAddress.length < 8) {
      setFormError('Please type your full street address, city, and country for delivery.');
      return;
    }

    setFormError(null);
    const now = new Date();
    const claimId = `GIFT-${now.getTime().toString().slice(-6)}`;
    const voucherCode = `XMAS-2026-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const newClaim: ChristmasGiftClaim = {
      claimId,
      voucherCode,
      giftId: wonGift.id,
      giftTitle: wonGift.title,
      giftCategory: wonGift.category,
      estimatedValueUsd: wonGift.valueUsd,
      giftImage: wonGift.image,
      claimedVia: 'spin_wheel',
      recipientName: cleanName,
      recipientEmail: cleanEmail,
      shippingAddress: cleanAddress,
      sizeOrPreference: wonGift.needsSize ? sizeOrPreference : undefined,
      holidayNote: holidayNote.trim() || undefined,
      status: 'confirmed_queued',
      claimedAt: now.toISOString(),
      dateStr: now.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    onSubmitClaim(newClaim);
    setHolidayNote('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="won-gift-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#020611]/90 backdrop-blur-md p-3 sm:p-5 overflow-y-auto animate-fadeIn"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-[#071226] border border-amber-400/65 shadow-2xl overflow-hidden text-slate-100 my-auto">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#1a0a14] via-[#0b1b3a] to-[#071226] border-b border-blue-800/70 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <Gift className="w-5 h-5 text-red-400" />
              <span>Winning Spin Unlocked!</span>
            </div>
            <h2
              id="won-gift-modal-title"
              className="font-display text-2xl sm:text-3xl font-black text-white leading-snug"
            >
              {wonGift.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close won gift modal"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#040a18] hover:bg-blue-900/50 border border-blue-800/70 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 space-y-6 max-h-[78vh] overflow-y-auto">
          {step === 'reveal' ? (
            <>
              {/* Specific Gift Photo & Details */}
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-[#040a18] border border-amber-400/55 shadow-lg">
                <img
                  src={normalizePhotoSrc(wonGift.image)}
                  alt={wonGift.title}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={(e) => handleImageFallback(e)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#040a18]/90 via-transparent to-transparent" />
                <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-center justify-between gap-2 text-sm font-mono">
                  <span className="font-bold text-white">{wonGift.categoryText}</span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    Estimated Value: ${formatUsd(wonGift.valueUsd, false)} · Free Prize
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                  {wonGift.description}
                </p>

                <div className="p-4 rounded-2xl bg-[#040a18] border border-blue-800/70 space-y-2.5">
                  <div className="text-sm font-bold text-amber-200">
                    What Is Included With Your Gift:
                  </div>
                  <ul className="space-y-2 text-sm sm:text-base text-slate-100">
                    {wonGift.includes.map((item) => (
                      <li key={item} className="flex items-center gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Primary Claim Reward Button */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('claim_form')}
                  className="flex-1 min-h-[56px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-red-700 to-blue-700 hover:brightness-110 text-white font-bold text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-xl border border-amber-300/60"
                >
                  <PackageCheck className="w-6 h-6" />
                  <span>Claim Reward</span>
                </button>

                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[56px] px-5 py-3.5 rounded-2xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-600/70 text-white font-bold text-base cursor-pointer"
                >
                  Close
                </button>
              </div>
            </>
          ) : (
            <form onSubmit={handleConfirmClaim} className="space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between gap-3 pb-2 border-b border-blue-900/60">
                <div>
                  <div className="text-sm font-bold text-amber-300">
                    Step 2: Where Should We Send Your Gift?
                  </div>
                  <div className="text-base font-bold text-white mt-0.5">{wonGift.title}</div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('reveal')}
                  className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0b1b3a] hover:bg-blue-900/60 border border-blue-700/70 text-sm font-bold text-blue-100 flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              </div>

              <div className="space-y-3.5">
                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    1. Your Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Type your full name"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    2. Your Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    3. Full Delivery Address &amp; Country *
                  </label>
                  <input
                    type="text"
                    required
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    placeholder="House number, Street, City, Postal Code, Country"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>

                {wonGift.needsSize && (
                  <div>
                    <label className="block text-sm font-semibold text-white mb-1.5">
                      Preferred Cap / Apparel Size
                    </label>
                    <select
                      value={sizeOrPreference}
                      onChange={(e) => setSizeOrPreference(e.target.value)}
                      className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white"
                    >
                      <option value="S / Adjustable Cap">Small / Adjustable Cap</option>
                      <option value="M / Adjustable Cap">Medium / Adjustable Cap</option>
                      <option value="L / Adjustable Cap">Large / Adjustable Cap</option>
                      <option value="XL / Fitted L-XL Cap">XL / Fitted L-XL Cap</option>
                      <option value="2XL / Fitted L-XL Cap">2XL / Fitted L-XL Cap</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-white mb-1.5">
                    Optional Note or Color Preference
                  </label>
                  <input
                    type="text"
                    value={holidayNote}
                    onChange={(e) => setHolidayNote(e.target.value)}
                    placeholder="Optional note"
                    className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#040a18] border border-blue-700/80 text-base text-white placeholder:text-slate-400"
                  />
                </div>
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-400/70 text-sm font-semibold text-red-100">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[56px] px-6 py-3.5 rounded-2xl bg-gradient-to-r from-red-600 to-blue-600 hover:brightness-110 text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2.5 cursor-pointer shadow-xl"
              >
                <PackageCheck className="w-6 h-6" />
                <span>Confirm &amp; Claim Reward</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
