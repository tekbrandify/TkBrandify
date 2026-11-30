import React from 'react';
import TekBrandifyLogo from './TekBrandifyLogo';

interface NotFoundViewProps {
  pathname: string;
  onGoHome: () => void;
}

export default function NotFoundView({ pathname, onGoHome }: NotFoundViewProps) {
  return (
    <div className="min-h-screen w-full bg-[#070707] text-white flex flex-col justify-between px-6 py-10 sm:px-10">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <button
          type="button"
          onClick={onGoHome}
          aria-label="Return to TekBrandify home"
          className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F16B0D] rounded-lg"
        >
          <TekBrandifyLogo className="w-36 sm:w-44 h-auto" />
        </button>
        <a
          href="mailto:support@tekbrandify.com.ng"
          className="text-xs sm:text-sm text-white/70 hover:text-[#F16B0D] transition-colors"
        >
          support@tekbrandify.com.ng
        </a>
      </header>

      <main className="w-full max-w-2xl mx-auto my-auto py-16 space-y-6">
        <p className="text-xs uppercase tracking-[0.2em] text-[#F16B0D]">Error 404</p>
        <h1 className="text-4xl sm:text-6xl font-semibold leading-none tracking-tight text-white">
          Page not found
        </h1>
        <p className="text-base text-white/70 leading-relaxed max-w-xl">
          The route <span className="font-mono text-white/90 break-all">{pathname}</span> does not
          exist on TekBrandify®. Return to the studio home page to explore our work, five service
          pillars, and 48h Rapid Sprint scopes.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[48px] px-7 py-3 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer hover:opacity-95 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Return to TekBrandify® Home
          </button>
          <a
            href="https://wa.me/2348067820332"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-6 py-3 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white text-sm inline-flex items-center justify-center transition-colors"
          >
            Message Studio on WhatsApp
          </a>
        </div>
      </main>

      <footer className="w-full max-w-5xl mx-auto pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs text-white/50">
        <p>Copyright © TekBrandify® 2026 — Lagos, Nigeria</p>
        <p>+234 806 782 0332 • WAT (UTC+1)</p>
      </footer>
    </div>
  );
}
