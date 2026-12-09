import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BRAND_INFO } from '../data/cahmacData';
import { Language, LocalizedContent, Theme } from '../i18n/translations';
import { PreferencesSwitch } from './PreferencesSwitch';

interface NavbarProps {
  navCopy: LocalizedContent['nav'];
  controlsCopy: LocalizedContent['controls'];
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Navbar({
  navCopy,
  controlsCopy,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'bg-[#F7FAF8]/92 dark:bg-[#121C17]/92 backdrop-blur-md border-b border-[#0C1912]/10 dark:border-white/12'
          : 'bg-gradient-to-b from-[#F7FAF8]/90 dark:from-[#121C17]/85 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-3 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-6">
        {/* Brand Wordmark + Official Logo */}
        <a
          href="#accueil"
          className="flex items-center gap-2 sm:gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669] dark:focus-visible:ring-[#10B981] rounded-md"
        >
          <img
            src={BRAND_INFO.logoUrl}
            alt="Logo CAHMAC"
            referrerPolicy="no-referrer"
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-full object-contain bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15 shrink-0"
          />
          <span className="font-display text-lg sm:text-2xl font-bold tracking-tight uppercase italic text-black dark:text-[#F3F7F4] whitespace-nowrap shrink-0">
            CAHMAC
          </span>
        </a>

        {/* Navigation links (Desktop) */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6 text-[15px] font-medium text-black dark:text-[#A2B3AA]"
        >
          {navCopy.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="relative py-1 hover:text-[#047857] dark:hover:text-[#F3F7F4] transition-colors duration-200 whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-px after:bg-[#059669] dark:after:bg-[#10B981] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Action Group: Always-visible Language + Theme controls */}
        <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
          <PreferencesSwitch
            variant="navbar"
            lang={lang}
            onChangeLang={onChangeLang}
            theme={theme}
            onToggleTheme={onToggleTheme}
            labels={controlsCopy}
          />

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? navCopy.closeMenu : navCopy.openMenu}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-lg border border-[#0C1912]/15 dark:border-white/15 text-black dark:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5 transition-colors cursor-pointer shrink-0"
          >
            {mobileOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Navigation mobile"
          className="lg:hidden bg-[#F7FAF8] dark:bg-[#1A2821] border-b border-[#0C1912]/10 dark:border-white/12 px-4 py-4 space-y-1"
        >
          {navCopy.links.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={handleLinkClick}
              className="block px-3 py-3 text-base font-medium text-black dark:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5 rounded-lg transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
