import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AgencyLocation, TeamMember } from './data/cahmacData';
import { getLocalizedContent, Language, Theme } from './i18n/translations';
import {
  CookiePreferences,
  initializeAnalytics,
  readStoredCookiePreferences,
  saveCookiePreferences,
  trackPageView,
} from './lib/analytics';
import { fetchPublicTeamMembers } from './services/adminApi';
import { AdminTeamMember } from './types/admin';
import { Preloader } from './components/Preloader';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { CorporateVideoSection } from './components/CorporateVideoSection';
import { VisionMissionSection } from './components/VisionMissionSection';
import { FaqSection } from './components/FaqSection';
import { ExpertiseCatalogSection } from './components/ExpertiseCatalogSection';
import { SectorsParallaxSection } from './components/SectorsParallaxSection';
import { MethodologyPinnedSection } from './components/MethodologyPinnedSection';
import { AgenciesTrustSection } from './components/AgenciesTrustSection';
import { QuoteSection } from './components/QuoteSection';
import { Footer } from './components/Footer';
import { AdminApp } from './components/admin/AdminApp';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { LegalPages } from './components/LegalPages';
import { NotFoundPage } from './components/NotFoundPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const normalizedPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const isAdminRoute = normalizedPath === '/admin' || normalizedPath.startsWith('/admin/');
  const isPrivacyRoute = normalizedPath === '/politique-de-confidentialite';
  const isTermsRoute = normalizedPath === '/conditions-generales';
  const isHomeRoute = normalizedPath === '/' || normalizedPath === '/index.html';
  const isNotFoundRoute = !isAdminRoute && !isPrivacyRoute && !isTermsRoute && !isHomeRoute;

  const [cookiePrefs, setCookiePrefs] = useState<CookiePreferences | null>(() =>
    typeof window !== 'undefined' ? readStoredCookiePreferences() : null
  );
  const [cookieBannerOpen, setCookieBannerOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? readStoredCookiePreferences() === null : false
  );

  const [preloaderDone, setPreloaderDone] = useState(false);
  const [remoteTeam, setRemoteTeam] = useState<AdminTeamMember[] | null>(null);
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('cahmac-lang');
      return saved === 'en' ? 'en' : 'fr';
    } catch {
      return 'fr';
    }
  });
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('cahmac-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  const content = getLocalizedContent(lang);

  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedAgencyId, setSelectedAgencyId] =
    useState<AgencyLocation['id']>('libreville');
  const [selectedSector, setSelectedSector] = useState<string>(
    content.sectors.items[0].name
  );
  const [videoPlaySignal, setVideoPlaySignal] = useState(0);

  const navigate = useCallback((nextPath: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Initialize analytics only if user already granted consent
  useEffect(() => {
    if (cookiePrefs?.analytics && !isAdminRoute) {
      initializeAnalytics();
      trackPageView(normalizedPath);
    }
  }, [cookiePrefs?.analytics, isAdminRoute, normalizedPath]);

  // Load any team overrides managed from /admin when visiting the public site
  useEffect(() => {
    if (!isHomeRoute) return;
    let active = true;
    fetchPublicTeamMembers().then((members) => {
      if (active && members && members.length > 0) {
        setRemoteTeam(members);
      }
    });
    return () => {
      active = false;
    };
  }, [isHomeRoute]);

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cahmac-theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Sync language attribute, page title, robots meta, and active sector label
  useEffect(() => {
    document.documentElement.lang = isAdminRoute ? 'fr' : lang;
    if (isAdminRoute) {
      document.title = 'Administration — CAHMAC';
    } else if (isPrivacyRoute) {
      document.title =
        lang === 'fr'
          ? 'Politique de confidentialité — CAHMAC'
          : 'Privacy Policy — CAHMAC';
    } else if (isTermsRoute) {
      document.title =
        lang === 'fr'
          ? 'Conditions générales — CAHMAC'
          : 'Terms & Conditions — CAHMAC';
    } else if (isNotFoundRoute) {
      document.title =
        lang === 'fr' ? 'Page introuvable (404) — CAHMAC' : 'Page not found (404) — CAHMAC';
    } else {
      document.title = content.documentTitle;
    }

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isAdminRoute || isNotFoundRoute) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute(
        'content',
        isAdminRoute ? 'noindex, nofollow, noarchive' : 'noindex, follow'
      );
    } else if (robotsMeta) {
      robotsMeta.remove();
    }

    if (isAdminRoute) return;

    try {
      localStorage.setItem('cahmac-lang', lang);
    } catch {
      // Ignore storage errors
    }

    // Keep selectedSector aligned when switching between FR and EN
    const frSectors = getLocalizedContent('fr').sectors.items;
    const enSectors = getLocalizedContent('en').sectors.items;
    const matchIndex =
      lang === 'en'
        ? frSectors.findIndex((s) => s.name === selectedSector)
        : enSectors.findIndex((s) => s.name === selectedSector);
    if (matchIndex >= 0) {
      setSelectedSector(content.sectors.items[matchIndex].name);
    } else if (
      !content.sectors.items.some((s) => s.name === selectedSector) &&
      selectedSector !== content.quote.otherSector
    ) {
      setSelectedSector(content.sectors.items[0].name);
    }
  }, [
    isAdminRoute,
    isPrivacyRoute,
    isTermsRoute,
    isNotFoundRoute,
    lang,
    content,
    selectedSector,
  ]);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    const handleResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isAdminRoute]);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleSelectSectorForQuote = (sectorName: string) => {
    setSelectedSector(sectorName);
    scrollToSection('devis');
  };

  const handleSelectAgencyForQuote = (agencyId: AgencyLocation['id']) => {
    setSelectedAgencyId(agencyId);
    scrollToSection('devis');
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleSaveCookieConsent = (analyticsEnabled: boolean) => {
    const saved = saveCookiePreferences(analyticsEnabled);
    setCookiePrefs(saved);
    setCookieBannerOpen(false);
    if (analyticsEnabled) {
      trackPageView(normalizedPath);
    }
  };

  const navigateToQuote = () => {
    if (!isHomeRoute) {
      navigate('/');
      window.setTimeout(() => scrollToSection('devis'), 180);
      return;
    }
    scrollToSection('devis');
  };

  if (isAdminRoute) {
    return (
      <AdminApp
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onBackToSite={() => navigate('/')}
      />
    );
  }

  const cookieBannerElement = (
    <CookieConsentBanner
      lang={lang}
      visible={cookieBannerOpen}
      initialPreferences={cookiePrefs}
      onAcceptAll={() => handleSaveCookieConsent(true)}
      onRejectAll={() => handleSaveCookieConsent(false)}
      onSaveCustom={(analyticsEnabled) => handleSaveCookieConsent(analyticsEnabled)}
      onOpenPrivacy={() => navigate('/politique-de-confidentialite')}
      onClose={() => setCookieBannerOpen(false)}
    />
  );

  if (isPrivacyRoute || isTermsRoute) {
    return (
      <>
        <LegalPages
          page={isPrivacyRoute ? 'privacy' : 'terms'}
          lang={lang}
          theme={theme}
          onChangeLang={setLang}
          onToggleTheme={handleToggleTheme}
          onBackHome={() => navigate('/')}
          onRequestQuote={navigateToQuote}
          onOpenOtherLegal={() =>
            navigate(isPrivacyRoute ? '/conditions-generales' : '/politique-de-confidentialite')
          }
          onManageCookies={() => setCookieBannerOpen(true)}
        />
        {cookieBannerElement}
      </>
    );
  }

  if (isNotFoundRoute) {
    return (
      <>
        <NotFoundPage
          lang={lang}
          theme={theme}
          onChangeLang={setLang}
          onToggleTheme={handleToggleTheme}
          onBackHome={() => navigate('/')}
          onRequestQuote={navigateToQuote}
        />
        {cookieBannerElement}
      </>
    );
  }

  const visionMissionCopy = remoteTeam
    ? {
        ...content.visionMission,
        team: {
          ...content.visionMission.team,
          members: remoteTeam.map(
            (m): TeamMember => ({
              id: m.id,
              name: m.name,
              role: lang === 'en' ? m.roleEn || m.role : m.role,
              city: m.city,
              image: m.image,
            })
          ),
        },
      }
    : content.visionMission;

  return (
    <div className="min-h-screen bg-[#F7FAF8] dark:bg-[#121C17] text-black dark:text-[#F3F7F4] transition-colors duration-300">
      <Preloader
        copy={content.preloader}
        legalName={content.brand.legalName}
        onComplete={handlePreloaderComplete}
      />

      <ScrollProgressBar ready={preloaderDone} />

      <Navbar
        navCopy={content.nav}
        controlsCopy={content.controls}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onRequestQuote={() => scrollToSection('devis')}
      />

      <main>
        <HeroSection
          ready={preloaderDone}
          copy={content.hero}
          motto={content.brand.motto}
          onExploreExpertise={() => scrollToSection('expertises')}
          onRequestQuote={() => scrollToSection('devis')}
          onWatchVideo={() => {
            scrollToSection('film-institutionnel');
            setVideoPlaySignal((prev) => prev + 1);
          }}
        />

        <CorporateVideoSection
          copy={content.videoShowcase}
          externalPlaySignal={videoPlaySignal}
        />

        <VisionMissionSection
          copy={visionMissionCopy}
          legalName={content.brand.legalName}
        />

        <FaqSection
          copy={content.faq}
          onRequestQuote={() => scrollToSection('devis')}
        />

        <ExpertiseCatalogSection
          copy={content.expertise}
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          onProceedToQuote={() => scrollToSection('devis')}
        />

        <SectorsParallaxSection
          copy={content.sectors}
          onSelectSectorForQuote={handleSelectSectorForQuote}
        />

        <MethodologyPinnedSection copy={content.methodology} />

        <AgenciesTrustSection
          copy={content.agenciesTrust}
          selectedAgencyId={selectedAgencyId}
          onSelectAgencyForQuote={handleSelectAgencyForQuote}
        />

        <QuoteSection
          copy={content.quote}
          agencies={content.agenciesTrust.agencies}
          domains={content.expertise.domains}
          individualTraining={content.expertise.individualTraining}
          sectors={content.sectors.items}
          selectedAgencyId={selectedAgencyId}
          onChangeAgency={setSelectedAgencyId}
          selectedServices={selectedServices}
          onToggleService={handleToggleService}
          selectedSector={selectedSector}
          onChangeSector={setSelectedSector}
        />
      </main>

      <Footer
        copy={content.footer}
        brandCopy={content.brand}
        navLinks={content.nav.links}
        controlsCopy={content.controls}
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenPrivacy={() => navigate('/politique-de-confidentialite')}
        onOpenTerms={() => navigate('/conditions-generales')}
        onManageCookies={() => setCookieBannerOpen(true)}
      />

      {cookieBannerElement}
    </div>
  );
}
