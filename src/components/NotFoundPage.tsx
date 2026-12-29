import { ArrowLeft, ArrowRight, Compass } from 'lucide-react';
import { BRAND_INFO } from '../data/cahmacData';
import { Language, Theme } from '../i18n/translations';
import { PreferencesSwitch } from './PreferencesSwitch';

interface NotFoundPageProps {
  lang: Language;
  theme: Theme;
  onChangeLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onBackHome: () => void;
  onRequestQuote: () => void;
}

export function NotFoundPage({
  lang,
  theme,
  onChangeLang,
  onToggleTheme,
  onBackHome,
  onRequestQuote,
}: NotFoundPageProps) {
  const isFr = lang === 'fr';

  return (
    <div className="min-h-screen bg-[#F7FAF8] dark:bg-[#121C17] text-black dark:text-[#F3F7F4] flex flex-col transition-colors duration-300">
      <header className="h-16 sm:h-20 px-4 sm:px-8 border-b border-[#0C1912]/10 dark:border-white/12 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2.5 cursor-pointer"
        >
          <img
            src={BRAND_INFO.logoUrl}
            alt="Logo CAHMAC"
            className="w-8 h-8 rounded-full object-contain bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15"
          />
          <span className="font-display text-lg font-bold uppercase italic tracking-tight text-black dark:text-[#F3F7F4]">
            CAHMAC
          </span>
        </button>

        <PreferencesSwitch
          variant="navbar"
          lang={lang}
          onChangeLang={onChangeLang}
          theme={theme}
          onToggleTheme={onToggleTheme}
          labels={{
            light: isFr ? 'Clair' : 'Light',
            dark: isFr ? 'Sombre' : 'Dark',
            themeLabel: isFr ? 'Thème' : 'Theme',
            langLabel: isFr ? 'Langue' : 'Language',
          }}
        />
      </header>

      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="max-w-lg w-full text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#047857]/25 dark:border-[#10B981]/30 flex items-center justify-center">
            <Compass className="w-8 h-8 text-[#047857] dark:text-[#34D399]" aria-hidden="true" />
          </div>

          <p className="font-mono text-sm font-semibold text-[#047857] dark:text-[#34D399] tabular-nums tracking-widest">
            {isFr ? 'ERREUR 404' : 'ERROR 404'}
          </p>

          <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4]">
            {isFr ? 'Page introuvable' : 'Page not found'}
          </h1>

          <p className="text-base text-black/80 dark:text-[#C7D3CC] leading-relaxed">
            {isFr
              ? 'La page que vous recherchez n’existe pas ou a été déplacée. Retrouvez nos formations, audits ISO et inspections depuis l’accueil.'
              : 'The page you are looking for does not exist or has been moved. Explore our training, ISO audits, and inspections from the home page.'}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg border border-[#0C1912]/20 dark:border-white/20 bg-white dark:bg-[#1A2821] hover:bg-[#EDF3EF] dark:hover:bg-white/10 text-black dark:text-[#F3F7F4] font-semibold text-sm transition-colors cursor-pointer min-h-[46px]"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{isFr ? 'Retour à l’accueil' : 'Back to home'}</span>
            </button>

            <button
              type="button"
              onClick={onRequestQuote}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-sm transition-colors cursor-pointer min-h-[46px]"
            >
              <span>{isFr ? 'Demander un devis' : 'Request a quote'}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
