import { AGENCIES, BRAND_INFO } from '../data/cahmacData';
import { Language, LocalizedContent, Theme } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { PreferencesSwitch } from './PreferencesSwitch';

interface FooterProps {
  copy: LocalizedContent['footer'];
  brandCopy: LocalizedContent['brand'];
  navLinks: LocalizedContent['nav']['links'];
  controlsCopy: LocalizedContent['controls'];
  lang: Language;
  onChangeLang: (lang: Language) => void;
  theme: Theme;
  onToggleTheme: () => void;
}

export function Footer({
  copy,
  brandCopy,
  navLinks,
  controlsCopy,
  lang,
  onChangeLang,
  theme,
  onToggleTheme,
}: FooterProps) {
  return (
    <footer className="bg-[#E6EFE9] dark:bg-[#0F1713] border-t border-[#0C1912]/10 dark:border-white/12 py-10 sm:py-12 transition-colors duration-300">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[#0C1912]/10 dark:border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <img
                src={BRAND_INFO.logoUrl}
                alt="Logo officiel CAHMAC"
                referrerPolicy="no-referrer"
                className="w-11 h-11 rounded-full object-contain bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15"
              />
              <div>
                <p className="font-display text-lg sm:text-xl font-bold uppercase italic text-black dark:text-[#F3F7F4]">
                  {brandCopy.legalName}
                </p>
                <p className="text-sm text-[#047857] dark:text-[#10B981]">
                  {brandCopy.tagline}
                </p>
              </div>
            </div>
            <p className="mt-4 text-base text-black dark:text-[#A2B3AA] max-w-sm leading-relaxed">
              <BrandNameText text={copy.description} />
            </p>
            <div className="mt-6">
              <PreferencesSwitch
                lang={lang}
                onChangeLang={onChangeLang}
                theme={theme}
                onToggleTheme={onToggleTheme}
                labels={controlsCopy}
              />
            </div>
          </div>

          {/* Navigation Mirror */}
          <div className="md:col-span-3">
            <p className="text-sm font-semibold text-black dark:text-[#F3F7F4] mb-4">
              {copy.navTitle}
            </p>
            <ul className="space-y-2.5 text-base text-black dark:text-[#A2B3AA]">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="hover:text-[#047857] dark:hover:text-[#F3F7F4] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Implantations */}
          <div className="md:col-span-4">
            <p className="text-sm font-semibold text-black dark:text-[#F3F7F4] mb-4">
              {copy.contactTitle}
            </p>
            <div className="space-y-2 text-base text-black dark:text-[#A2B3AA]">
              <p className="text-black dark:text-[#F3F7F4] font-medium">
                {brandCopy.headquarters}
              </p>
              <p className="font-mono tabular-nums">{BRAND_INFO.phones.join(' · ')}</p>
              {BRAND_INFO.emails.map((mail) => (
                <p key={mail}>
                  <a
                    href={`mailto:${mail}`}
                    className="hover:text-[#047857] dark:hover:text-[#10B981] transition-colors"
                  >
                    {mail}
                  </a>
                </p>
              ))}
              <p className="pt-2 text-sm text-black dark:text-[#6E8177]">
                {copy.locationsLabel} : {AGENCIES.map((a) => a.city).join(' · ')}
              </p>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-black dark:text-[#6E8177]">
          <p>
            © {new Date().getFullYear()}{' '}
            <span className="uppercase italic">{brandCopy.legalName}</span> (
            <span className="uppercase italic">{BRAND_INFO.shortName}</span>). {copy.rights}
          </p>
          <p>
            <BrandNameText text={copy.accreditationLine} />
          </p>
        </div>
      </div>
    </footer>
  );
}
