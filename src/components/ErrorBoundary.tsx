import React from 'react';
import TekBrandifyLogo from './TekBrandifyLogo';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[TekBrandify] Unhandled UI error:', error.message, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#070707] text-white flex items-center justify-center px-6 py-16">
          <div className="w-full max-w-xl rounded-3xl border border-white/15 bg-[#121212] p-8 sm:p-10 space-y-6">
            <TekBrandifyLogo className="w-40 h-auto" />
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-widest text-[#F16B0D]">
                Temporary Display Recovery
              </p>
              <h1 className="text-2xl sm:text-3xl font-medium leading-tight text-white">
                Something interrupted this view
              </h1>
              <p className="text-sm text-white/70 leading-relaxed">
                Reload the page to restore the TekBrandify® studio experience, or reach Michael
                Okpala directly on WhatsApp or email.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="min-h-[46px] px-6 py-3 rounded-full bg-linear-to-r from-[#F16B0D] to-[#E61416] text-white text-sm font-medium cursor-pointer hover:opacity-95 transition-opacity"
              >
                Reload Studio Page
              </button>
              <a
                href="https://wa.me/2348067820332"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[46px] px-5 py-3 rounded-full border border-white/20 bg-white/5 hover:bg-white/10 text-white text-sm inline-flex items-center justify-center transition-colors"
              >
                WhatsApp +234 806 782 0332
              </a>
              <a
                href="mailto:support@tekbrandify.com.ng"
                className="text-xs text-white/65 hover:text-[#F16B0D] underline transition-colors ml-1"
              >
                support@tekbrandify.com.ng
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
