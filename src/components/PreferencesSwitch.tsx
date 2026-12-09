import { Globe, Moon, Sun } from 'lucide-react';
import { Language, Theme } from '../i18n/translations';

interface PreferencesSwitchProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
  labels: {
    light: string;
    dark: string;
    themeLabel: string;
    langLabel: string;
  };
  variant?: 'navbar' | 'footer';
}

export function PreferencesSwitch({
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
  labels,
  variant = 'footer',
}: PreferencesSwitchProps) {
  const isNavbar = variant === 'navbar';

  return (
    <div
      className={`inline-flex items-center ${
        isNavbar ? 'gap-1.5 sm:gap-2' : 'flex-wrap gap-2'
      }`}
    >
      {/* Language Segmented Control */}
      <div
        role="group"
        aria-label={labels.langLabel}
        className={`inline-flex items-center rounded-lg bg-white/90 dark:bg-[#1A2821]/90 border border-[#0C1912]/12 dark:border-white/15 backdrop-blur-md ${
          isNavbar ? 'p-0.5' : 'p-1'
        }`}
      >
        <Globe
          className={`text-[#047857] dark:text-[#10B981] shrink-0 ${
            isNavbar ? 'hidden sm:block w-3.5 h-3.5 mx-1.5' : 'w-3.5 h-3.5 mx-1.5'
          }`}
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => onChangeLang('fr')}
          aria-pressed={lang === 'fr'}
          className={`font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isNavbar ? 'px-1.5 sm:px-2 py-1 text-xs sm:text-sm' : 'px-2.5 py-1 text-sm'
          } ${
            lang === 'fr'
              ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
              : 'text-black dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4]'
          }`}
        >
          FR
        </button>
        <button
          type="button"
          onClick={() => onChangeLang('en')}
          aria-pressed={lang === 'en'}
          className={`font-mono font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            isNavbar ? 'px-1.5 sm:px-2 py-1 text-xs sm:text-sm' : 'px-2.5 py-1 text-sm'
          } ${
            lang === 'en'
              ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
              : 'text-black dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4]'
          }`}
        >
          EN
        </button>
      </div>

      {/* Light / Dark Theme Toggle */}
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={`${labels.themeLabel}: ${theme === 'dark' ? labels.light : labels.dark}`}
        title={theme === 'dark' ? labels.light : labels.dark}
        className={`inline-flex items-center justify-center rounded-lg bg-white/90 dark:bg-[#1A2821]/90 border border-[#0C1912]/12 dark:border-white/15 text-sm font-medium text-black dark:text-[#F3F7F4] hover:border-[#059669]/50 dark:hover:border-[#10B981]/50 backdrop-blur-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          isNavbar ? 'w-8 h-8 sm:w-auto sm:h-auto sm:gap-1.5 sm:px-2.5 sm:py-1.5' : 'gap-2 px-3 py-1.5'
        }`}
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-3.5 h-3.5 text-[#F59E0B] shrink-0" aria-hidden="true" />
            <span className={isNavbar ? 'hidden xl:inline' : 'inline'}>{labels.light}</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-[#047857] shrink-0" aria-hidden="true" />
            <span className={isNavbar ? 'hidden xl:inline' : 'inline'}>{labels.dark}</span>
          </>
        )}
      </button>
    </div>
  );
}
