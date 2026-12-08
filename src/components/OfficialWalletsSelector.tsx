import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Lock,
  Mail,
  Send,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import {
  CompanyWalletRecord,
  OfficialWalletSymbol,
  PaymentAccountRequest,
} from '../types';

interface OfficialWalletsSelectorProps {
  wallets: CompanyWalletRecord[];
  selectedSymbol?: OfficialWalletSymbol;
  onSelectSymbol?: (symbol: OfficialWalletSymbol) => void;
  mode?: 'company' | 'personal';
  compact?: boolean;
  onRequestWallet?: (symbol: OfficialWalletSymbol) => void;
  pendingWalletRequest?: PaymentAccountRequest | null;
  issuedWalletDetails?: string | null;
  onOpenInbox?: () => void;
}

export const OfficialWalletsSelector: React.FC<OfficialWalletsSelectorProps> = ({
  wallets,
  selectedSymbol,
  onSelectSymbol,
  mode = 'company',
  onRequestWallet,
  pendingWalletRequest,
  issuedWalletDetails,
  onOpenInbox,
}) => {
  const enabledWallets = wallets.filter((w) => w.enabled);
  const [internalSymbol, setInternalSymbol] = useState<OfficialWalletSymbol>(
    selectedSymbol || enabledWallets[0]?.symbol || 'BTC'
  );
  const [copiedIssued, setCopiedIssued] = useState(false);

  const activeSymbol = selectedSymbol || internalSymbol;
  const activeWallet =
    enabledWallets.find((w) => w.symbol === activeSymbol) || enabledWallets[0];

  const handleSelect = (symbol: OfficialWalletSymbol) => {
    setInternalSymbol(symbol);
    onSelectSymbol?.(symbol);
  };

  if (enabledWallets.length === 0) {
    return null;
  }

  return (
    <div className="p-4 sm:p-5 rounded-xl bg-[#08142b] border border-blue-500/45 text-xs sm:text-sm text-slate-200 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-bold text-white flex items-center gap-2">
          {mode === 'personal' ? (
            <Wallet className="w-4 h-4 text-blue-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-blue-400 shrink-0" />
          )}
          <span>
            {mode === 'personal'
              ? 'Personal Wallet Asset Selection (Site Management Issued)'
              : 'Select Crypto / PayPal USD Asset (Site Management Issued)'}
          </span>
        </div>
        <span className="text-[11px] font-mono text-blue-300">
          In-Site Management Table
        </span>
      </div>

      {/* Coin Selection Tabs */}
      <div className="space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-300">
          Select Your Preferred Asset:
        </div>
        <div className="flex flex-wrap gap-1.5">
          {enabledWallets.map((wallet) => {
            const isSelected = activeWallet?.symbol === wallet.symbol;
            return (
              <button
                key={wallet.symbol}
                type="button"
                onClick={() => handleSelect(wallet.symbol)}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-blue-600 to-red-600 text-white border-blue-400 shadow-sm'
                    : 'bg-[#040a18] border-blue-900/70 text-slate-300 hover:text-white hover:border-blue-500/60'
                }`}
              >
                {wallet.symbol}
              </button>
            );
          })}
        </div>
      </div>

      {/* In-Site Site Management Table Wallet Request / Issued Box (No Public Addresses Displayed) */}
      {activeWallet && (
        <div className="p-4 rounded-xl bg-[#040a18] border border-blue-900/70 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-white">{activeWallet.name}</div>
            <div className="text-[11px] font-mono text-blue-300">{activeWallet.network}</div>
          </div>

          {issuedWalletDetails && issuedWalletDetails.trim() ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Provisioned by Elon Musk Official Management Table</span>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(issuedWalletDetails.trim());
                    setCopiedIssued(true);
                    setTimeout(() => setCopiedIssued(false), 2000);
                  }}
                  className="px-2.5 py-1 rounded-md bg-[#08142b] border border-blue-700/70 text-[11px] font-mono text-blue-200 hover:text-white flex items-center gap-1 cursor-pointer"
                >
                  {copiedIssued ? (
                    <Check className="w-3 h-3 text-emerald-400" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                  <span>{copiedIssued ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="p-2.5 rounded-lg bg-[#08142b] border border-emerald-500/45 font-mono text-xs text-emerald-200 break-all whitespace-pre-wrap select-all">
                {issuedWalletDetails.trim()}
              </div>
            </div>
          ) : pendingWalletRequest ? (
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>Wallet Address Requested from Site Management Table</span>
                </span>
                <span className="text-[10px] font-mono text-blue-300">
                  {pendingWalletRequest.id} · Pending Issuance
                </span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Your request for a verified <strong className="text-white">{activeWallet.symbol}</strong>{' '}
                wallet address has been sent to the Elon Musk Official Management Table. Once
                provisioned inside the site, it will appear here and in your In-App Inbox.
              </p>
              {onOpenInbox && (
                <button
                  type="button"
                  onClick={onOpenInbox}
                  className="px-3.5 py-2 rounded-lg bg-[#08142b] border border-blue-500/50 hover:border-blue-400 text-blue-200 hover:text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-400" />
                  <span>Open In-App Inbox</span>
                </button>
              )}
            </div>
          ) : onRequestWallet ? (
            <div className="space-y-2.5">
              <p className="text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                <Lock className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
                <span>
                  For visitor protection, wallet addresses are not displayed publicly on the site.
                  Request your <strong className="text-white">{activeWallet.symbol}</strong> wallet
                  address directly from the <strong className="text-white">Elon Musk Official Management Table</strong> inside this site.
                </span>
              </p>
              <button
                type="button"
                onClick={() => onRequestWallet(activeWallet.symbol)}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 hover:brightness-110 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md cursor-pointer transition-all"
              >
                <Send className="w-3.5 h-3.5 shrink-0" />
                <span>Request {activeWallet.symbol} Wallet from Site Management Table</span>
              </button>
            </div>
          ) : (
            <p className="text-xs text-slate-300 leading-relaxed flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 text-red-400 shrink-0 mt-0.5" />
              <span>
                For visitor protection, wallet addresses are hidden publicly and issued privately inside
                the site by the <strong className="text-white">Elon Musk Official Management Table</strong>.
                Use the request button below to receive your <strong className="text-white">{activeWallet.symbol}</strong> wallet address in-site and in your In-App Inbox.
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};
