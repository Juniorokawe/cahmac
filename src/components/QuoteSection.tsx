import { FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Check, Copy, Mail, Send, X } from 'lucide-react';
import { AgencyLocation, BRAND_INFO, ExpertiseDomain, SectorItem } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';

interface QuoteSectionProps {
  copy: LocalizedContent['quote'];
  agencies: AgencyLocation[];
  domains: ExpertiseDomain[];
  individualTraining: LocalizedContent['expertise']['individualTraining'];
  sectors: SectorItem[];
  selectedAgencyId: AgencyLocation['id'];
  onChangeAgency: (agencyId: AgencyLocation['id']) => void;
  selectedServices: string[];
  onToggleService: (serviceId: string) => void;
  selectedSector: string;
  onChangeSector: (sector: string) => void;
}

interface QuoteErrors {
  company?: string;
  contactName?: string;
  email?: string;
  phone?: string;
  services?: string;
}

export function QuoteSection({
  copy,
  agencies,
  domains,
  individualTraining,
  sectors,
  selectedAgencyId,
  onChangeAgency,
  selectedServices,
  onToggleService,
  selectedSector,
  onChangeSector,
}: QuoteSectionProps) {
  const [company, setCompany] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [participants, setParticipants] = useState(copy.volumes[0]);
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<QuoteErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const hasReturnedFromConfirmRef = useRef(false);

  const activeAgency = agencies.find((a) => a.id === selectedAgencyId) || agencies[0];

  // Sync default volume option when language switches
  useEffect(() => {
    if (!copy.volumes.includes(participants)) {
      setParticipants(copy.volumes[0]);
    }
  }, [copy.volumes, participants]);

  useEffect(() => {
    if (selectedServices.length > 0 && errors.services) {
      setErrors((prev) => ({ ...prev, services: undefined }));
    }
  }, [selectedServices, errors.services]);

  const validate = (): boolean => {
    const nextErrors: QuoteErrors = {};
    if (!company.trim()) nextErrors.company = copy.errors.company;
    if (!contactName.trim()) nextErrors.contactName = copy.errors.contactName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = copy.errors.email;
    }
    if (!/^[+\d\s().-]{7,20}$/.test(phone.trim())) {
      nextErrors.phone = copy.errors.phone;
    }
    if (selectedServices.length === 0 && !details.trim()) {
      nextErrors.services = copy.errors.services;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildSummaryText = (refCode: string) => {
    const L = copy.confirmation.summaryLabels;
    const selectedDomainLabels = domains
      .filter((d) => selectedServices.includes(d.id))
      .map((d) => `- ${d.title}`);

    if (selectedServices.includes(individualTraining.id)) {
      selectedDomainLabels.unshift(
        `- ${individualTraining.title} (${individualTraining.badge})`
      );
    }

    const serviceLabels = selectedDomainLabels.join('\n');

    return [
      `${L.ref} : ${refCode}`,
      `${L.agency} : CAHMAC ${activeAgency.city} (${activeAgency.region})`,
      `${L.company} : ${company.trim()}`,
      `${L.contact} : ${contactName.trim()}`,
      `${L.email} : ${email.trim()}`,
      `${L.phone} : ${phone.trim()}`,
      `${L.sector} : ${selectedSector}`,
      `${L.volume} : ${participants}`,
      `${L.domains} :\n${serviceLabels || `- ${copy.confirmation.customNeed}`}`,
      details.trim() ? `${L.details} :\n${details.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  };

  // Subtle GSAP confirmation entrance when quote is submitted
  useEffect(() => {
    if (!submittedRef || !confirmationRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Ensure confirmation card stays comfortably in view on mobile/compact screens
    const rect = confirmationRef.current.getBoundingClientRect();
    if (rect.top < 96 || rect.top > window.innerHeight * 0.75) {
      confirmationRef.current.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }

    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        confirmationRef.current,
        { opacity: 0, y: 18, scale: 0.985 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.48,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        '.quote-confirm-badge',
        { scale: 0.65, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          duration: 0.45,
          delay: 0.08,
          ease: 'back.out(1.7)',
          clearProps: 'transform',
        }
      );

      gsap.fromTo(
        '.quote-confirm-ring',
        { scale: 0.85, opacity: 0.55 },
        {
          scale: 1.55,
          opacity: 0,
          duration: 0.75,
          delay: 0.12,
          ease: 'power2.out',
        }
      );

      gsap.fromTo(
        '.quote-confirm-stagger',
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.06,
          delay: 0.12,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, confirmationRef);

    return () => ctx.revert();
  }, [submittedRef]);

  // Subtle return transition when reopening form from confirmation
  useEffect(() => {
    if (submittedRef !== null || !hasReturnedFromConfirmRef.current || !formRef.current) {
      return;
    }
    hasReturnedFromConfirmRef.current = false;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        formRef.current,
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.36,
          ease: 'power2.out',
          clearProps: 'transform',
        }
      );
    }, formRef);

    return () => ctx.revert();
  }, [submittedRef]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting || !validate()) return;

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const nextRef = `CAHMAC-${new Date().getFullYear()}-${randomCode}`;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || !formRef.current) {
      setSubmittedRef(nextRef);
      return;
    }

    setIsSubmitting(true);
    gsap.to(formRef.current, {
      opacity: 0,
      y: -10,
      duration: 0.18,
      ease: 'power2.in',
      onComplete: () => {
        setIsSubmitting(false);
        setSubmittedRef(nextRef);
      },
    });
  };

  const handleCopySummary = async () => {
    if (!submittedRef) return;
    try {
      await navigator.clipboard.writeText(buildSummaryText(submittedRef));
      setCopied(true);
      if (
        copyBtnRef.current &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        gsap.fromTo(
          copyBtnRef.current,
          { scale: 0.96 },
          { scale: 1, duration: 0.28, ease: 'back.out(2)', clearProps: 'transform' }
        );
      }
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    hasReturnedFromConfirmRef.current = true;
    setSubmittedRef(null);
    setCopied(false);
  };

  const mailtoHref = submittedRef
    ? `mailto:${BRAND_INFO.emails[0]}?cc=${encodeURIComponent(
        BRAND_INFO.emails[1]
      )}&subject=${encodeURIComponent(
        `[Devis ${submittedRef}] ${activeAgency.city} - ${company}`
      )}&body=${encodeURIComponent(buildSummaryText(submittedRef))}`
    : '#';

  const isIndividualActive = selectedServices.includes(individualTraining.id);

  return (
    <section
      id="devis"
      className="relative py-12 sm:py-16 bg-[#EDF3EF] dark:bg-[#16221C] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Context & Agency Contact Card */}
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
              {copy.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
              {copy.headline}
            </h2>
            <p className="mt-4 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
              <BrandNameText text={copy.subtitle} />
            </p>

            {/* Agency Switcher */}
            <div className="mt-8">
              <span className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-3">
                {copy.stepAgency}
              </span>
              <div className="grid grid-cols-2 gap-3">
                {agencies.map((agency) => {
                  const isActive = agency.id === selectedAgencyId;
                  return (
                    <button
                      key={agency.id}
                      type="button"
                      onClick={() => onChangeAgency(agency.id)}
                      className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/70 dark:border-[#10B981]/70 text-black dark:text-[#F3F7F4]'
                          : 'bg-white dark:bg-[#121C17] border-[#0C1912]/10 dark:border-white/12 text-black dark:text-[#A2B3AA] hover:border-[#0C1912]/25 dark:hover:border-white/25'
                      }`}
                    >
                      <div className="font-display font-semibold text-base text-black dark:text-[#F3F7F4]">
                        {agency.city}
                      </div>
                      <div className="text-sm text-black dark:text-[#6E8177] mt-0.5 truncate">
                        {agency.region}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Direct Lines */}
            <div className="mt-8 p-6 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10 space-y-3">
              <p className="text-sm font-medium text-[#047857] dark:text-[#10B981]">
                {copy.directLine} · {activeAgency.city}
              </p>
              <p className="font-mono text-lg font-semibold text-black dark:text-[#F3F7F4] tabular-nums">
                {BRAND_INFO.phones.join(' / ')}
              </p>
              <div className="text-sm sm:text-base text-black dark:text-[#A2B3AA] space-y-1">
                {BRAND_INFO.emails.map((mail) => (
                  <p key={mail}>{mail}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Right Form or Confirmation State */}
          <div className="lg:col-span-7">
            {submittedRef ? (
              <div
                ref={confirmationRef}
                role="status"
                aria-live="polite"
                className="p-8 sm:p-10 rounded-xl bg-white dark:bg-[#1D2C24] border border-[#059669]/50 dark:border-[#10B981]/50"
              >
                <div className="relative w-12 h-12 mb-6">
                  <span
                    aria-hidden="true"
                    className="quote-confirm-ring pointer-events-none absolute inset-0 rounded-full border border-[#059669]/50 dark:border-[#10B981]/50 opacity-0"
                  />
                  <div className="quote-confirm-badge relative w-12 h-12 rounded-full bg-[#059669]/15 dark:bg-[#10B981]/15 border border-[#059669]/40 dark:border-[#10B981]/40 flex items-center justify-center">
                    <Check
                      className="w-6 h-6 text-[#047857] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                <p className="quote-confirm-stagger font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                  {copy.confirmation.badgePrefix} · {submittedRef}
                </p>
                <h3 className="quote-confirm-stagger mt-2 font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
                  <BrandNameText text={copy.confirmation.titlePrefix} /> {activeAgency.city}{' '}
                  {copy.confirmation.titleSuffix}
                </h3>
                <p className="quote-confirm-stagger mt-3 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                  <BrandNameText text={copy.confirmation.description} />
                </p>

                <div className="quote-confirm-stagger mt-6 p-4 rounded-lg bg-[#F7FAF8] dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10 text-sm sm:text-base text-black dark:text-[#DDE7E1] font-mono whitespace-pre-wrap leading-relaxed">
                  {buildSummaryText(submittedRef)}
                </div>

                <div className="quote-confirm-stagger mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={mailtoHref}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-base font-semibold transition-colors"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>
                      <BrandNameText text={copy.confirmation.sendEmail} />
                    </span>
                  </a>

                  <button
                    ref={copyBtnRef}
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-lg border border-[#0C1912]/15 dark:border-white/15 bg-[#F7FAF8] dark:bg-[#121C17] hover:bg-[#EDF3EF] dark:hover:bg-white/5 text-base font-medium text-black dark:text-[#F3F7F4] transition-colors cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check
                          className="w-4 h-4 text-[#047857] dark:text-[#10B981]"
                          aria-hidden="true"
                        />
                        <span>{copy.confirmation.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>{copy.confirmation.copySummary}</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-3 text-base text-black dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] cursor-pointer"
                  >
                    {copy.confirmation.editRequest}
                  </button>
                </div>
              </div>
            ) : (
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                noValidate
                className="p-6 sm:p-8 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10 space-y-6"
              >
                {/* 2. Domain Multi-Selection Synced with Catalog */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-black dark:text-[#A2B3AA]">
                      {copy.stepDomains}
                    </span>
                    <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                      {selectedServices.length} {copy.selectedCountSuffix}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleService(individualTraining.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors cursor-pointer ${
                        isIndividualActive
                          ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#059669] dark:border-[#10B981] text-black dark:text-[#F3F7F4]'
                          : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#059669]/40 dark:border-[#10B981]/40 text-black dark:text-[#DDE7E1] hover:border-[#059669] dark:hover:border-[#10B981]'
                      }`}
                    >
                      <span>
                        {individualTraining.title} ({individualTraining.badge})
                      </span>
                      {isIndividualActive && (
                        <X
                          className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    {domains.map((domain) => {
                      const active = selectedServices.includes(domain.id);
                      return (
                        <button
                          key={domain.id}
                          type="button"
                          onClick={() => onToggleService(domain.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#ECFDF5] dark:bg-[#10B981]/15 border-[#059669] dark:border-[#10B981] text-black dark:text-[#F3F7F4]'
                              : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 text-black dark:text-[#A2B3AA] hover:border-[#0C1912]/30 dark:hover:border-white/25'
                          }`}
                        >
                          <span>{domain.title}</span>
                          {active && (
                            <X
                              className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {errors.services && (
                    <p
                      className="mt-2 text-sm text-[#B45309] dark:text-[#F59E0B]"
                      role="alert"
                    >
                      {errors.services}
                    </p>
                  )}
                </div>

                {/* Form Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="quote-company"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.companyLabel}
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder={copy.companyPlaceholder}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                    />
                    {errors.company && (
                      <p
                        className="mt-1 text-sm text-[#B45309] dark:text-[#F59E0B]"
                        role="alert"
                      >
                        {errors.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-name"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.nameLabel}
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                    />
                    {errors.contactName && (
                      <p
                        className="mt-1 text-sm text-[#B45309] dark:text-[#F59E0B]"
                        role="alert"
                      >
                        {errors.contactName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-email"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.emailLabel}
                    </label>
                    <input
                      id="quote-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={copy.emailPlaceholder}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                    />
                    {errors.email && (
                      <p
                        className="mt-1 text-sm text-[#B45309] dark:text-[#F59E0B]"
                        role="alert"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-phone"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.phoneLabel}
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={copy.phonePlaceholder}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] font-mono tabular-nums"
                    />
                    {errors.phone && (
                      <p
                        className="mt-1 text-sm text-[#B45309] dark:text-[#F59E0B]"
                        role="alert"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="quote-sector"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.sectorLabel}
                    </label>
                    <select
                      id="quote-sector"
                      value={selectedSector}
                      onChange={(e) => onChangeSector(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                    >
                      {sectors.map((s) => (
                        <option key={s.id} value={s.name}>
                          {s.name}
                        </option>
                      ))}
                      <option value={copy.otherSector}>{copy.otherSector}</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-volume"
                      className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                    >
                      {copy.volumeLabel}
                    </label>
                    <select
                      id="quote-volume"
                      value={participants}
                      onChange={(e) => setParticipants(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                    >
                      {copy.volumes.map((vol) => (
                        <option key={vol} value={vol}>
                          {vol}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="quote-details"
                    className="block text-sm font-medium text-black dark:text-[#A2B3AA] mb-1.5"
                  >
                    {copy.detailsLabel}
                  </label>
                  <textarea
                    id="quote-details"
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder={copy.detailsPlaceholder}
                    className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-base sm:text-lg transition-colors cursor-pointer disabled:opacity-75"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {copy.submitPrefix} {activeAgency.city}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
