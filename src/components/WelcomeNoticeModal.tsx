import React, { useEffect, useState } from 'react';
import { ShieldCheck, MapPin, HeartHandshake, X, CheckCircle2, ArrowRight } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { TrustLogo } from './TrustLogo';

export const WelcomeNoticeModal: React.FC = () => {
  const { content } = useContent();
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in duration-300"
      onClick={() => setIsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-popup-title"
    >
      <div
        className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-stone-200 overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-950 text-white relative">
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1.5 rounded-lg hover:bg-white/10 transition-colors"
            aria-label="Close welcome notice"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3.5">
            <TrustLogo size="md" variant="seal" />
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold text-amber-300 block">
                Official Nationwide Eligibility Notice
              </span>
              <h2 id="welcome-popup-title" className="font-serif font-bold text-xl text-white leading-tight mt-0.5">
                {content.general.trustName}
              </h2>
              <p className="text-xs text-emerald-200 mt-0.5">
                Reg. No. {content.general.trustDeedReg || 'ACT-08'} · Est. {content.general.establishedYear}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 sm:p-8 bg-[#FAFAF8] space-y-5 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-semibold">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>Serving All 64 Districts Across Bangladesh</span>
          </div>

          <div className="p-5 bg-white rounded-2xl border-2 border-emerald-700/25 shadow-xs space-y-2.5">
            <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-center mx-auto">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <p className="font-serif font-bold text-xl sm:text-2xl text-stone-900 leading-snug">
              "We are eligible to get support nation wide in Bangladesh."
            </p>
            <p className="text-sm sm:text-base font-medium text-emerald-800 pt-1">
              Thank you for your visit.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-stone-600">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>Authorized Non-Profit Charter</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
              <span>100% Direct Website Gifting</span>
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="w-full py-3.5 px-6 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-sm rounded-xl shadow-md transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.98]"
          >
            <span>Continue to Website</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
