import { ArrowLeft, ArrowRight, Cookie, Mail, ShieldCheck } from 'lucide-react';
import { AGENCIES, BRAND_INFO } from '../data/cahmacData';
import { Language, Theme } from '../i18n/translations';
import { PreferencesSwitch } from './PreferencesSwitch';

interface LegalPageProps {
  page: 'privacy' | 'terms';
  lang: Language;
  theme: Theme;
  onChangeLang: (lang: Language) => void;
  onToggleTheme: () => void;
  onBackHome: () => void;
  onRequestQuote: () => void;
  onOpenOtherLegal: () => void;
  onManageCookies: () => void;
}

export function LegalPages({
  page,
  lang,
  theme,
  onChangeLang,
  onToggleTheme,
  onBackHome,
  onRequestQuote,
  onOpenOtherLegal,
  onManageCookies,
}: LegalPageProps) {
  const isFr = lang === 'fr';
  const isPrivacy = page === 'privacy';
  const updatedDate = isFr ? '28 décembre 2026' : 'December 28, 2026';

  const title = isPrivacy
    ? isFr
      ? 'Politique de confidentialité'
      : 'Privacy Policy'
    : isFr
    ? 'Conditions générales d’utilisation'
    : 'Terms & Conditions';

  const kicker = isPrivacy
    ? isFr
      ? 'Protection des données · CAHMAC'
      : 'Data Protection · CAHMAC'
    : isFr
    ? 'Cadre juridique · CAHMAC'
    : 'Legal Framework · CAHMAC';

  return (
    <div className="min-h-screen bg-[#F7FAF8] dark:bg-[#121C17] text-black dark:text-[#F3F7F4] flex flex-col transition-colors duration-300">
      {/* Top Header */}
      <header className="sticky top-0 z-40 h-16 sm:h-20 bg-[#F7FAF8]/95 dark:bg-[#121C17]/95 backdrop-blur-md border-b border-[#0C1912]/10 dark:border-white/12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-semibold text-black dark:text-[#F3F7F4] hover:text-[#047857] dark:hover:text-[#34D399] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-display uppercase italic font-bold tracking-tight">CAHMAC</span>
            <span className="hidden sm:inline font-normal text-black/70 dark:text-[#C7D3CC]">
              · {isFr ? 'Retour à l’accueil' : 'Back to home'}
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
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 max-w-[900px] w-full mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="pb-8 border-b border-[#0C1912]/12 dark:border-white/12">
          <p className="text-sm font-semibold text-[#047857] dark:text-[#34D399] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            <span>{kicker}</span>
          </p>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4]">
            {title}
          </h1>
          <p className="mt-3 text-sm text-black/70 dark:text-[#A2B3AA]">
            {isFr ? 'Dernière mise à jour :' : 'Last updated:'} {updatedDate} ·{' '}
            <span className="uppercase italic">{BRAND_INFO.legalName}</span> (
            <span className="uppercase italic">CAHMAC</span>)
          </p>
        </div>

        {isPrivacy ? (
          <article className="mt-10 space-y-8 text-base leading-relaxed text-black/85 dark:text-[#DDE7E1]">
            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '1. Responsable du traitement' : '1. Data Controller'}
              </h2>
              <p>
                {isFr ? (
                  <>
                    Le présent site est édité par{' '}
                    <strong className="uppercase italic">{BRAND_INFO.legalName}</strong> (
                    <strong className="uppercase italic">CAHMAC</strong>), cabinet de formations
                    spécialisées, d’assistance technique, de conseil QHSE et d’inspection
                    industrielle basé à Libreville (Gabon), avec des agences à{' '}
                    {AGENCIES.map((a) => a.city).join(', ')}.
                  </>
                ) : (
                  <>
                    This website is operated by{' '}
                    <strong className="uppercase italic">{BRAND_INFO.legalName}</strong> (
                    <strong className="uppercase italic">CAHMAC</strong>), a specialized training,
                    technical assistance, QHSE consulting, and industrial inspection firm
                    headquartered in Libreville (Gabon), with offices in{' '}
                    {AGENCIES.map((a) => a.city).join(', ')}.
                  </>
                )}
              </p>
              <p>
                {isFr ? 'Contact confidentialité :' : 'Privacy contact:'}{' '}
                <a
                  href={`mailto:${BRAND_INFO.emails[0]}`}
                  className="font-semibold text-[#047857] dark:text-[#34D399] underline underline-offset-2"
                >
                  {BRAND_INFO.emails[0]}
                </a>
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '2. Données collectées' : '2. Data We Collect'}
              </h2>
              <p>
                {isFr
                  ? 'Lorsque vous soumettez une demande de devis via notre formulaire, nous collectons uniquement les informations nécessaires au traitement de votre besoin :'
                  : 'When you submit a quote request through our form, we collect only the details required to respond to your inquiry:'}
              </p>
              <ul className="list-disc pl-6 space-y-1.5">
                <li>
                  {isFr
                    ? 'Profil du demandeur (entreprise ou particulier) et agence souhaitée.'
                    : 'Applicant type (company or individual) and preferred office.'}
                </li>
                <li>
                  {isFr
                    ? 'Nom et prénom, nom de l’entreprise (le cas échéant), adresse e-mail et numéro de téléphone.'
                    : 'Full name, company name (if applicable), email address, and phone number.'}
                </li>
                <li>
                  {isFr
                    ? 'Domaine(s) d’expertise sélectionnés, secteur d’activité, volume estimé et précisions libres.'
                    : 'Selected expertise areas, industry sector, estimated volume, and optional project notes.'}
                </li>
                <li>
                  {isFr
                    ? 'Données techniques de sécurité (protection anti-spam et limitation temporaire du nombre de requêtes).'
                    : 'Technical security signals (anti-spam checks and temporary rate limiting).'}
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '3. Finalités et base légale' : '3. Purpose & Legal Basis'}
              </h2>
              <p>
                {isFr
                  ? 'Vos données sont utilisées exclusivement pour : (i) analyser votre demande et préparer une proposition commerciale ou technique, (ii) assurer le suivi de nos échanges, (iii) sécuriser le site contre les usages abusifs, et (iv) mesurer l’audience du site uniquement si vous y avez consenti.'
                  : 'Your data is used solely to: (i) review your request and prepare a technical or commercial proposal, (ii) follow up on our communications, (iii) protect the website against abuse, and (iv) measure site traffic only when you consent.'}
              </p>
              <p>
                {isFr
                  ? 'Nous ne vendons ni ne cédons vos données personnelles à des tiers à des fins publicitaires.'
                  : 'We never sell or rent your personal data to third parties for advertising purposes.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '4. Cookies et mesure d’audience' : '4. Cookies & Analytics'}
              </h2>
              <p>
                {isFr
                  ? 'Le site utilise un stockage local strictement nécessaire pour mémoriser votre langue, votre thème (clair/sombre) et vos préférences de confidentialité. Aucun outil de mesure d’audience n’est activé avant votre accord explicite.'
                  : 'This site uses strictly necessary local storage to remember your language, theme (light/dark), and privacy preferences. No audience analytics tool is loaded before your explicit consent.'}
              </p>
              <button
                type="button"
                onClick={onManageCookies}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#047857]/35 dark:border-[#10B981]/40 bg-[#ECFDF5] dark:bg-[#10B981]/10 text-sm font-semibold text-[#047857] dark:text-[#34D399] hover:opacity-90 transition-opacity cursor-pointer"
              >
                <Cookie className="w-4 h-4" aria-hidden="true" />
                <span>{isFr ? 'Gérer mes préférences cookies' : 'Manage cookie preferences'}</span>
              </button>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '5. Sécurité et durée de conservation' : '5. Security & Retention'}
              </h2>
              <p>
                {isFr
                  ? 'Les échanges sur la plateforme sont chiffrés via HTTPS. L’accès aux demandes de devis est strictement réservé à l’équipe habilitée de CAHMAC via authentification sécurisée. Les demandes de devis sont conservées pendant une durée maximale de 3 ans après le dernier contact actif, sauf obligation légale différente.'
                  : 'All platform traffic is encrypted via HTTPS. Access to quote requests is restricted strictly to authorized CAHMAC personnel through authenticated controls. Quote records are retained for up to 3 years after the last active contact unless required otherwise by law.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '6. Vos droits' : '6. Your Rights'}
              </h2>
              <p>
                {isFr
                  ? 'Conformément à la réglementation applicable au Gabon (loi n°001/2011 relative à la protection des données à caractère personnel) et aux standards internationaux, vous disposez d’un droit d’accès, de rectification, d’opposition et de suppression de vos données personnelles. Pour exercer vos droits, écrivez à :'
                  : 'In accordance with applicable data protection laws in Gabon (Law No. 001/2011) and international standards, you have the right to access, correct, object to, or delete your personal data. To exercise these rights, please email:'}
              </p>
              <a
                href={`mailto:${BRAND_INFO.emails[0]}?subject=${encodeURIComponent(
                  isFr ? 'Exercice de mes droits données personnelles' : 'Personal data rights request'
                )}`}
                className="inline-flex items-center gap-2 font-semibold text-[#047857] dark:text-[#34D399] underline underline-offset-2"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span>{BRAND_INFO.emails[0]}</span>
              </a>
            </section>
          </article>
        ) : (
          <article className="mt-10 space-y-8 text-base leading-relaxed text-black/85 dark:text-[#DDE7E1]">
            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '1. Objet' : '1. Purpose'}
              </h2>
              <p>
                {isFr ? (
                  <>
                    Les présentes conditions générales régissent l’accès et l’utilisation du site
                    web officiel de{' '}
                    <strong className="uppercase italic">{BRAND_INFO.legalName}</strong> (
                    <strong className="uppercase italic">CAHMAC</strong>). En naviguant sur ce site,
                    vous acceptez sans réserve les présentes conditions.
                  </>
                ) : (
                  <>
                    These terms and conditions govern access to and use of the official website of{' '}
                    <strong className="uppercase italic">{BRAND_INFO.legalName}</strong> (
                    <strong className="uppercase italic">CAHMAC</strong>). By browsing this site,
                    you agree to be bound by these terms.
                  </>
                )}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '2. Prestations et demandes de devis' : '2. Services & Quote Requests'}
              </h2>
              <p>
                {isFr
                  ? 'Les descriptions de formations, audits ISO, missions de conseil QHSE et inspections industrielles présentées sur ce site ont une valeur informative. Toute demande de devis envoyée en ligne ne constitue pas un contrat ferme : seule une proposition commerciale écrite et signée par CAHMAC et le client engage les parties.'
                  : 'Descriptions of training programs, ISO audits, QHSE consulting, and industrial inspections on this site are provided for informational purposes. Online quote requests do not constitute a binding contract; only a signed written proposal binds both parties.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '3. Propriété intellectuelle' : '3. Intellectual Property'}
              </h2>
              <p>
                {isFr
                  ? 'L’ensemble des contenus du site (textes, photographies de terrain, vidéos institutionnelles, logos, charte graphique et structure) est la propriété exclusive de CAHMAC ou de ses partenaires agréés. Toute reproduction, représentation ou diffusion sans autorisation écrite préalable est interdite.'
                  : 'All site content (text, field photographs, corporate videos, logos, design, and structure) is the exclusive property of CAHMAC or its authorized partners. Any unauthorized reproduction or distribution is prohibited.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '4. Utilisation acceptable et sécurité' : '4. Acceptable Use & Security'}
              </h2>
              <p>
                {isFr
                  ? 'Vous vous engagez à fournir des informations exactes dans les formulaires et à ne pas tenter de perturber le fonctionnement du site, d’envoyer du courrier indésirable (spam) ou d’accéder de manière non autorisée aux espaces réservés.'
                  : 'You agree to provide accurate details in our forms and not to disrupt site operation, submit spam, or attempt unauthorized access to restricted areas.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '5. Limitation de responsabilité' : '5. Limitation of Liability'}
              </h2>
              <p>
                {isFr
                  ? 'CAHMAC s’efforce de maintenir des informations exactes et un service accessible 24h/24, mais ne peut être tenu responsable d’une interruption temporaire, d’une maintenance technique ou d’erreurs indépendantes de sa volonté. Les agréments et références normes ISO demeurent soumis aux textes en vigueur des autorités compétentes.'
                  : 'CAHMAC strives to keep information accurate and the site accessible at all times, but cannot be held liable for temporary downtime, maintenance, or external errors beyond its control.'}
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                {isFr ? '6. Droit applicable et litiges' : '6. Governing Law'}
              </h2>
              <p>
                {isFr
                  ? 'Les présentes conditions générales sont régies par le droit gabonais. Tout différend relatif à leur interprétation ou exécution relève des juridictions compétentes de Libreville (Gabon).'
                  : 'These terms are governed by the laws of the Gabonese Republic. Any dispute shall fall under the jurisdiction of the competent courts of Libreville, Gabon.'}
              </p>
            </section>
          </article>
        )}

        {/* Bottom Legal Switch & Clear CTA */}
        <div className="mt-12 pt-8 border-t border-[#0C1912]/12 dark:border-white/12 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={onOpenOtherLegal}
            className="text-sm font-semibold text-[#047857] dark:text-[#34D399] hover:underline text-left cursor-pointer"
          >
            {isPrivacy
              ? isFr
                ? 'Consulter les conditions générales →'
                : 'Read Terms & Conditions →'
              : isFr
              ? 'Consulter la politique de confidentialité →'
              : 'Read Privacy Policy →'}
          </button>

          <button
            type="button"
            onClick={onRequestQuote}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-sm transition-colors cursor-pointer"
          >
            <span>{isFr ? 'Demander un devis gratuit' : 'Request a free quote'}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  );
}
