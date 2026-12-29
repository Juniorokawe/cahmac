import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AgencyLocation, TeamMember } from './data/cahmacData';
import { getLocalizedContent, Language, Theme } from './i18n/translations';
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

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname || '/' : '/'
  );
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');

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

  // Load any team overrides managed from /admin when visiting the public site
  useEffect(() => {
    if (isAdminRoute) return;
    let active = true;
    fetchPublicTeamMembers().then((members) => {
      if (active && members && members.length > 0) {
        setRemoteTeam(members);
      }
    });
    return () => {
      active = false;
    };
  }, [isAdminRoute]);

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
    document.title = isAdminRoute
      ? 'Administration — CAHMAC'
      : content.documentTitle;

    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isAdminRoute) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.setAttribute('name', 'robots');
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.setAttribute('content', 'noindex, nofollow, noarchive');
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
  }, [isAdminRoute, lang, content, selectedSector]);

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

  if (isAdminRoute) {
    return (
      <AdminApp
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onBackToSite={() => navigate('/')}
      />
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
      />
    </div>
  );
}
