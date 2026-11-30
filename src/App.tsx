/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { LenisProvider } from './components/LenisProvider';
import { GetInTouchModalProvider } from './components/GetInTouchModal';
import Header from './components/Header';
import HeroSection from './components/HeroSection';
import PortfolioSection from './components/PortfolioSection';
import WhyWorkWithMeSection from './components/WhyWorkWithMeSection';
import ServicesSection from './components/ServicesSection';
import ScopeExplorerSection from './components/ScopeExplorerSection';
import AwardsSection from './components/AwardsSection';
import ClientBlurSection from './components/ClientBlurSection';
import TestimonialsSection from './components/TestimonialsSection';
import FAQSection from './components/FAQSection';
import FooterSection from './components/FooterSection';
import NotFoundView from './components/NotFoundView';

function isHomePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  return normalized === '/' || normalized === '/index.html';
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleGoHome = useCallback(() => {
    window.history.pushState({}, '', '/');
    setPathname('/');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleNavigateSection = useCallback((hash: string) => {
    const cleanHash = hash.startsWith('#') ? hash : `#${hash}`;
    window.history.pushState({}, '', `/${cleanHash}`);
    setPathname('/');
    window.requestAnimationFrame(() => {
      const target = document.querySelector(cleanHash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  // Shared scope state connecting ServicesSection ("Systems That Speak to Your Market")
  // directly to the Interactive Five Pillar Scope Explorer starting from ₦360,000
  const [selectedScopePillarIds, setSelectedScopePillarIds] = useState<string[]>([
    'brand-identity',
  ]);
  const [inspectedPillarId, setInspectedPillarId] = useState<string>('brand-identity');

  const handleTogglePillar = useCallback((pillarId: string) => {
    setSelectedScopePillarIds((prev) =>
      prev.includes(pillarId) ? prev.filter((id) => id !== pillarId) : [...prev, pillarId]
    );
  }, []);

  const handleSelectPillarFromServices = useCallback((pillarId: string) => {
    setSelectedScopePillarIds((prev) => (prev.includes(pillarId) ? prev : [...prev, pillarId]));
    setInspectedPillarId(pillarId);
  }, []);

  if (!isHomePath(pathname)) {
    return (
      <NotFoundView
        pathname={pathname}
        onGoHome={handleGoHome}
        onNavigateSection={handleNavigateSection}
      />
    );
  }

  return (
    <LenisProvider>
      <GetInTouchModalProvider>
        <div className="elenavoss-body">
          <Header />
          <main id="main-content">
            <HeroSection />
            <PortfolioSection />
            <WhyWorkWithMeSection />
            <ServicesSection onSelectPillarForScope={handleSelectPillarFromServices} />
            <ScopeExplorerSection
              selectedPillarIds={selectedScopePillarIds}
              onTogglePillar={handleTogglePillar}
              onSetPillarIds={setSelectedScopePillarIds}
              inspectedPillarId={inspectedPillarId}
              onInspectPillar={setInspectedPillarId}
            />
            <AwardsSection />
            <ClientBlurSection />
            <TestimonialsSection />
            <FAQSection />
          </main>
          <FooterSection />
        </div>
      </GetInTouchModalProvider>
    </LenisProvider>
  );
}
