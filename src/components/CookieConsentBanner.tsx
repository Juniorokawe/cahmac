import { useState } from 'react';
import { Cookie, Settings2, X } from 'lucide-react';
import { Language } from '../i18n/translations';
import { CookiePreferences } from '../lib/analytics';

interface CookieConsentBannerProps {
  lang: Language;
  visible: boolean;
  initialPreferences: CookiePreferences | null;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onSaveCustom: (analyticsEnabled: boolean) => void;
  onOpenPrivacy: () => void;
  onClose?: () => void;
}

export function CookieConsentBanner({
  lang,
  visible,
  initialPreferences,
  onAcceptAll,
  onRejectAll,
  onSaveCustom,
  onOpenPrivacy,
  onClose,
}: CookieConsentBannerProps) {
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(
    initialPreferences?.analytics ?? false
  );

  if (!visible) return null;

  const isFr = lang === 'fr';

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label={isFr ? 'Préférences de confidentialité et cookies' : 'Privacy and cookie preferences'}
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:left-6 sm:right-6 lg:max-w-3xl lg:mx-auto z-50 rounded-xl bg-white dark:bg-[#131D18] border border-[#0C1912]/15 dark:border-white/15 shadow-2xl p-5 sm:p-6 text-black dark:text-[#F3F7F4]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-[#ECFDF5] dark:bg-[#10B981]/15 border border-[#047857]/25 dark:border-[#10B981]/30 flex items-center justify-center shrink-0 mt-0.5">
            <Cookie className="w-4 h-4 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="font-display font-bold text-base text-black dark:text-[#F3F7F4]">
              {isFr ? 'Respect de votre vie privée' : 'Your privacy matters'}
            </h2>
            <p className="mt-1 text-sm text-black/80 dark:text-[#C7D3CC] leading-relaxed">
              {isFr
                ? 'Nous utilisons un stockage local essentiel (langue et thème) et, uniquement avec votre accord, des cookies de mesure d’audience anonymisés pour améliorer le site.'
                : 'We use essential local storage (language and theme) and, only with your consent, anonymized audience analytics cookies to improve this website.'}{' '}
              <button
                type="button"
                onClick={onOpenPrivacy}
                className="font-semibold text-[#047857] dark:text-[#34D399] underline underline-offset-2 hover:opacity-80 cursor-pointer"
              >
                {isFr ? 'Politique de confidentialité' : 'Privacy Policy'}
              </button>
              .
            </p>
          </div>
        </div>

        {onClose && initialPreferences && (
          <button
            type="button"
            onClick={onClose}
            aria-label={isFr ? 'Fermer' : 'Close'}
            className="p-1.5 rounded-lg text-black/65 dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {showCustomize && (
        <div className="mt-4 pt-4 border-t border-[#0C1912]/10 dark:border-white/10 space-y-3">
          <div className="flex items-start justify-between gap-4 p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10">
            <div>
              <div className="text-sm font-semibold text-black dark:text-[#F3F7F4]">
                {isFr ? 'Stockage essentiel' : 'Essential storage'}
              </div>
              <p className="text-xs text-black/75 dark:text-[#A2B3AA] mt-0.5">
                {isFr
                  ? 'Nécessaire au fonctionnement (langue FR/EN, thème clair/sombre, choix cookies).'
                  : 'Required for basic functionality (FR/EN language, light/dark theme, cookie choice).'}
              </p>
            </div>
            <span className="text-xs font-semibold text-[#047857] dark:text-[#34D399] whitespace-nowrap shrink-0 pt-0.5">
              {isFr ? 'Toujours actif' : 'Always active'}
            </span>
          </div>

          <label className="flex items-start justify-between gap-4 p-3 rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 cursor-pointer">
            <div>
              <div className="text-sm font-semibold text-black dark:text-[#F3F7F4]">
                {isFr ? 'Mesure d’audience' : 'Audience analytics'}
              </div>
              <p className="text-xs text-black/75 dark:text-[#A2B3AA] mt-0.5">
                {isFr
                  ? 'Statistiques agrégées de fréquentation pour améliorer nos contenus et services.'
                  : 'Aggregated traffic statistics used to improve our content and services.'}
              </p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="mt-1 w-5 h-5 accent-[#047857] dark:accent-[#10B981] shrink-0 cursor-pointer"
            />
          </label>
        </div>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={() => setShowCustomize((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#0C1912]/15 dark:border-white/15 text-sm font-medium text-black dark:text-[#F3F7F4] hover:bg-[#EDF3EF] dark:hover:bg-white/5 transition-colors cursor-pointer min-h-[42px]"
        >
          <Settings2 className="w-4 h-4" aria-hidden="true" />
          <span>{isFr ? 'Personnaliser' : 'Customize'}</span>
        </button>

        <button
          type="button"
          onClick={onRejectAll}
          className="px-4 py-2.5 rounded-lg border border-[#0C1912]/20 dark:border-white/20 bg-white dark:bg-[#1A2821] hover:bg-[#EDF3EF] dark:hover:bg-white/10 text-sm font-semibold text-black dark:text-[#F3F7F4] transition-colors cursor-pointer min-h-[42px]"
        >
          {isFr ? 'Tout refuser' : 'Reject all'}
        </button>

        {showCustomize ? (
          <button
            type="button"
            onClick={() => onSaveCustom(analyticsEnabled)}
            className="px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm font-semibold transition-colors cursor-pointer min-h-[42px]"
          >
            {isFr ? 'Enregistrer mes choix' : 'Save preferences'}
          </button>
        ) : (
          <button
            type="button"
            onClick={onAcceptAll}
            className="px-5 py-2.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm font-semibold transition-colors cursor-pointer min-h-[42px]"
          >
            {isFr ? 'Tout accepter' : 'Accept all'}
          </button>
        )}
      </div>
    </div>
  );
}
