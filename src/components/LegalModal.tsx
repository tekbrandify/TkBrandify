import React, { useEffect } from 'react';
import { useBodyScrollLock } from '../utils/scrollLock';
import { useLenis } from './LenisProvider';

export type LegalDocType = 'privacy' | 'terms';

interface LegalModalProps {
  doc: LegalDocType | null;
  onClose: () => void;
}

export default function LegalModal({ doc, onClose }: LegalModalProps) {
  const lenis = useLenis();
  useBodyScrollLock(Boolean(doc));

  useEffect(() => {
    if (!doc) return;
    lenis?.stop();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      lenis?.start();
    };
  }, [doc, onClose, lenis]);

  if (!doc) return null;

  const isPrivacy = doc === 'privacy';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
      data-lenis-prevent=""
      data-lenis-prevent-touch=""
      data-lenis-prevent-wheel=""
      className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-0 sm:px-6 bg-black/80 backdrop-blur-md overscroll-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full sm:max-w-2xl h-[100dvh] sm:h-auto sm:max-h-[85dvh] flex flex-col overflow-hidden rounded-none sm:rounded-3xl border-0 sm:border sm:border-white/15 bg-[#0d0d0d] text-white">
        <div className="shrink-0 flex items-start justify-between gap-4 border-b border-white/10 p-5 sm:p-8 sm:pb-4 bg-[#0d0d0d]">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#F16B0D]">
              TekBrandify® Studio • Lagos, Nigeria
            </p>
            <h2 id="legal-modal-title" className="text-2xl font-medium text-white mt-1">
              {isPrivacy ? 'Privacy Policy' : 'Terms of Service'}
            </h2>
            <p className="text-xs text-white/50 mt-1">Effective Date: January 2026</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="shrink-0 size-11 rounded-full border border-white/20 bg-white/5 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ×
            </span>
          </button>
        </div>

        <div
          data-lenis-prevent=""
          data-lenis-prevent-touch=""
          data-lenis-prevent-wheel=""
          style={{ WebkitOverflowScrolling: 'touch' }}
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain touch-pan-y p-5 sm:p-8 sm:pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] space-y-6"
        >

        {isPrivacy ? (
          <div className="space-y-4 text-sm text-white/75 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">1. Information We Collect</h3>
              <p>
                When you submit a project inquiry or scope request on tekbrandify.com.ng, we collect
                only the details you provide: your name, email address, optional phone or WhatsApp
                number, selected service pillars, and project brief.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">2. How We Use Your Details</h3>
              <p>
                Your inquiry is routed directly to our studio desk at support@tekbrandify.com.ng so
                Michael Okpala and the TekBrandify® team can prepare your written scope, timeline,
                and quote. We never sell, rent, or broker client contact data to third parties.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">3. Local Browser Storage</h3>
              <p>
                We store only your recent inquiry reference codes in your browser&apos;s local
                storage for your convenience. No third party advertising trackers or behavioral ad
                pixels are loaded by this website.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">4. Data Access &amp; Deletion</h3>
              <p>
                You may request access to, correction of, or deletion of your submitted inquiry
                details at any time by emailing{' '}
                <a
                  href="mailto:support@tekbrandify.com.ng"
                  className="text-[#F16B0D] underline hover:opacity-85"
                >
                  support@tekbrandify.com.ng
                </a>
                .
              </p>
            </section>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-white/75 leading-relaxed">
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">1. Studio Scopes &amp; Estimates</h3>
              <p>
                Prices shown in the TekBrandify® Scope Explorer represent starting engagement tiers
                in Nigerian Naira (NGN) for Lagos and global clients. Final deliverables, sprint
                dates, and fixed fees are confirmed in writing before work begins.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">
                2. 48h Rapid Sprints &amp; Milestones
              </h3>
              <p>
                48h Rapid Sprint slots begin once the brief, brand assets, and kickoff milestone
                payment are confirmed. Milestone billing protects both scope velocity and delivery
                quality across Brand Identity, Web Development, UI/UX, Strategy, and AI Automation.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">
                3. Intellectual Property Ownership
              </h3>
              <p>
                Upon receipt of final milestone payment, full commercial rights and source files for
                custom deliverables created specifically for your project transfer to your
                organization. TekBrandify® retains the right to display completed work in its studio
                portfolio unless covered by a mutual NDA.
              </p>
            </section>
            <section className="space-y-1.5">
              <h3 className="text-base font-medium text-white">4. Governing Law &amp; Contact</h3>
              <p>
                These terms are governed by the laws of the Federal Republic of Nigeria. Questions
                about any engagement may be directed to{' '}
                <a
                  href="mailto:support@tekbrandify.com.ng"
                  className="text-[#F16B0D] underline hover:opacity-85"
                >
                  support@tekbrandify.com.ng
                </a>{' '}
                or +234 806 782 0332.
              </p>
            </section>
          </div>
        )}

        <div className="pt-4 border-t border-white/10 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-white text-[#111111] text-sm font-medium cursor-pointer hover:bg-white/90 transition-colors"
          >
            Close
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
