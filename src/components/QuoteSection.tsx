import { FormEvent, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Copy,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Send,
  User,
} from 'lucide-react';
import { AgencyLocation, BRAND_INFO, ExpertiseDomain, SectorItem } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { trackEvent } from '../lib/analytics';
import { submitQuoteRequest } from '../services/adminApi';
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

type ClientType = 'company' | 'individual';
type FormStep = 1 | 2;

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
  const [step, setStep] = useState<FormStep>(1);
  const [clientType, setClientType] = useState<ClientType>('company');
  const [customNeedSelected, setCustomNeedSelected] = useState(false);
  const [showExtraForIndividual, setShowExtraForIndividual] = useState(false);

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
  // Anti-spam honeypot field (never visible to real users)
  const [honeypot, setHoneypot] = useState('');

  const formRef = useRef<HTMLFormElement>(null);
  const stepPanelRef = useRef<HTMLDivElement>(null);
  const confirmationRef = useRef<HTMLDivElement>(null);
  const copyBtnRef = useRef<HTMLButtonElement>(null);
  const formStartedAtRef = useRef<number>(Date.now());
  const hasReturnedFromConfirmRef = useRef(false);
  const hasMountedStepRef = useRef(false);

  const activeAgency = agencies.find((a) => a.id === selectedAgencyId) || agencies[0];
  const isIndividual = clientType === 'individual';
  const isIndividualTrainingSelected = selectedServices.includes(individualTraining.id);

  // Sync default volume option when language switches
  useEffect(() => {
    if (!copy.volumes.includes(participants)) {
      setParticipants(copy.volumes[0]);
    }
  }, [copy.volumes, participants]);

  // Clear service error as soon as user makes a choice
  useEffect(() => {
    if ((selectedServices.length > 0 || customNeedSelected) && errors.services) {
      setErrors((prev) => ({ ...prev, services: undefined }));
    }
  }, [selectedServices.length, customNeedSelected, errors.services]);

  // Gentle transition when switching between Step 1 and Step 2
  useEffect(() => {
    if (!hasMountedStepRef.current) {
      hasMountedStepRef.current = true;
      return;
    }
    if (submittedRef || !stepPanelRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        stepPanelRef.current,
        { opacity: 0, x: step === 2 ? 16 : -16 },
        {
          opacity: 1,
          x: 0,
          duration: 0.3,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      );
    }, formRef);

    return () => ctx.revert();
  }, [step, submittedRef]);

  // Subtle GSAP confirmation entrance when quote is submitted
  useEffect(() => {
    if (!submittedRef || !confirmationRef.current) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  const handleSelectClientType = (nextType: ClientType) => {
    setClientType(nextType);
    setErrors((prev) => ({ ...prev, company: undefined, services: undefined }));
    if (nextType === 'individual') {
      if (!selectedServices.includes(individualTraining.id)) {
        onToggleService(individualTraining.id);
      }
      setCustomNeedSelected(false);
    }
  };

  const handleToggleCustomNeed = () => {
    setCustomNeedSelected((prev) => !prev);
    if (errors.services) {
      setErrors((prev) => ({ ...prev, services: undefined }));
    }
  };

  const validateStep1 = (): boolean => {
    if (selectedServices.length === 0 && !customNeedSelected) {
      setErrors((prev) => ({ ...prev, services: copy.errors.services }));
      return false;
    }
    setErrors((prev) => ({ ...prev, services: undefined }));
    return true;
  };

  const validateStep2 = (): boolean => {
    const nextErrors: QuoteErrors = {};
    if (!isIndividual && !company.trim()) nextErrors.company = copy.errors.company;
    if (!contactName.trim()) nextErrors.contactName = copy.errors.contactName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = copy.errors.email;
    }
    if (!/^[+\d\s().-]{7,20}$/.test(phone.trim())) {
      nextErrors.phone = copy.errors.phone;
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleGoToStep2 = () => {
    if (!validateStep1()) return;
    setStep(2);
    formRef.current?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
    });
  };

  const handleStepNav = (target: FormStep) => {
    if (submittedRef) return;
    if (target === 1) {
      setStep(1);
    } else if (validateStep1()) {
      setStep(2);
    }
  };

  const selectedServiceLabels = (() => {
    const labels: string[] = [];
    if (isIndividualTrainingSelected) {
      labels.push(`${individualTraining.title} (${individualTraining.badge})`);
    }
    domains
      .filter((d) => selectedServices.includes(d.id))
      .forEach((d) => labels.push(d.title));
    if (labels.length === 0 && customNeedSelected) {
      labels.push(copy.confirmation.customNeed);
    }
    return labels;
  })();

  const buildSummaryText = (refCode: string) => {
    const L = copy.confirmation.summaryLabels;
    const serviceLines = selectedServiceLabels.map((label) => `- ${label}`).join('\n');

    return [
      `${L.ref} : ${refCode}`,
      `${L.profile} : ${
        isIndividual ? copy.clientTypes.individual : copy.clientTypes.company
      }`,
      `${L.agency} : CAHMAC ${activeAgency.city} (${activeAgency.region})`,
      !isIndividual ? `${L.company} : ${company.trim()}` : '',
      `${L.contact} : ${contactName.trim()}`,
      `${L.email} : ${email.trim()}`,
      `${L.phone} : ${phone.trim()}`,
      !isIndividual ? `${L.sector} : ${selectedSector}` : '',
      `${L.volume} : ${isIndividual ? copy.individualVolumeLabel : participants}`,
      `${L.domains} :\n${serviceLines || `- ${copy.confirmation.customNeed}`}`,
      details.trim() ? `${L.details} :\n${details.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      handleGoToStep2();
      return;
    }
    if (isSubmitting || !validateStep2()) return;

    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const nextRef = `CAHMAC-${new Date().getFullYear()}-${randomCode}`;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Persist quote request to backend (/api/quotes or Supabase) with anti-spam guards
    void submitQuoteRequest({
      refCode: nextRef,
      clientType,
      agencyId: activeAgency.id,
      agencyCity: activeAgency.city,
      company: isIndividual ? '' : company.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      sector: isIndividual ? '' : selectedSector,
      volume: isIndividual ? copy.individualVolumeLabel : participants,
      services: selectedServiceLabels,
      details: details.trim(),
      website: honeypot,
      startedAt: formStartedAtRef.current,
    });

    trackEvent('quote_submitted', {
      client_type: clientType,
      agency: activeAgency.id,
    });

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
    setStep(2);
  };

  const subjectOwner = isIndividual ? contactName.trim() : company.trim();
  const mailtoHref = submittedRef
    ? `mailto:${BRAND_INFO.emails[0]}?cc=${encodeURIComponent(
        BRAND_INFO.emails[1]
      )}&subject=${encodeURIComponent(
        `[Devis ${submittedRef}] ${activeAgency.city}${subjectOwner ? ` - ${subjectOwner}` : ''}`
      )}&body=${encodeURIComponent(buildSummaryText(submittedRef))}`
    : '#';

  const totalSelectedCount = selectedServices.length + (customNeedSelected && selectedServices.length === 0 ? 1 : 0);

  return (
    <section
      id="devis"
      className="relative py-12 sm:py-16 bg-[#EDF3EF] dark:bg-[#16221C] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Clear Overview, 2-Step Tracker & Direct Contact */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
                {copy.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
                {copy.headline}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
                <BrandNameText text={copy.subtitle} />
              </p>
            </div>

            {/* Interactive 2-Step Guide */}
            {!submittedRef && (
              <div className="space-y-3" aria-label={copy.kicker}>
                {([1, 2] as const).map((num) => {
                  const isActive = step === num;
                  const isDone = step > num;
                  const title = num === 1 ? copy.step1Title : copy.step2Title;
                  const subtitle = num === 1 ? copy.step1Subtitle : copy.step2Subtitle;

                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handleStepNav(num)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-white dark:bg-[#1B3126] border-[#059669]/60 dark:border-[#10B981]/60'
                          : isDone
                          ? 'bg-white/75 dark:bg-[#121C17] border-[#059669]/30 dark:border-[#10B981]/30 hover:border-[#059669]/60 dark:hover:border-[#10B981]/60'
                          : 'bg-white/50 dark:bg-[#121C17]/70 border-[#0C1912]/10 dark:border-white/10 hover:border-[#0C1912]/25 dark:hover:border-white/25'
                      }`}
                    >
                      <span
                        className={`w-9 h-9 rounded-full font-mono text-sm font-semibold flex items-center justify-center shrink-0 tabular-nums transition-colors ${
                          isDone
                            ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B]'
                            : isActive
                            ? 'bg-[#ECFDF5] dark:bg-[#10B981]/20 text-[#047857] dark:text-[#10B981] border border-[#059669]/50 dark:border-[#10B981]/50'
                            : 'bg-[#EDF3EF] dark:bg-[#1A2821] text-black dark:text-[#A2B3AA]'
                        }`}
                      >
                        {isDone ? <Check className="w-4 h-4" aria-hidden="true" /> : `0${num}`}
                      </span>
                      <div className="min-w-0">
                        <div className="font-display font-semibold text-base text-black dark:text-[#F3F7F4]">
                          {title}
                        </div>
                        <div className="text-sm text-black/75 dark:text-[#A2B3AA] truncate">
                          {subtitle}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Direct Contact Links (1-tap phone & email) */}
            <div className="pt-6 border-t border-[#0C1912]/10 dark:border-white/10 space-y-3">
              <div>
                <p className="text-sm font-semibold text-[#047857] dark:text-[#10B981]">
                  {copy.directLine}
                </p>
                <p className="text-sm text-black/75 dark:text-[#A2B3AA] mt-0.5">
                  {copy.directLineHint}
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-1">
                {BRAND_INFO.phones.map((num) => (
                  <a
                    key={num}
                    href={`tel:${num}`}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-[#121C17] border border-[#0C1912]/12 dark:border-white/12 hover:border-[#059669] dark:hover:border-[#10B981] font-mono text-sm font-semibold text-black dark:text-[#F3F7F4] tabular-nums transition-colors whitespace-nowrap"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                    <span>{num}</span>
                  </a>
                ))}
              </div>
              <div className="flex flex-col gap-1.5 pt-1">
                {BRAND_INFO.emails.map((mail) => (
                  <a
                    key={mail}
                    href={`mailto:${mail}`}
                    className="inline-flex items-center gap-2 text-sm sm:text-base text-black dark:text-[#A2B3AA] hover:text-[#047857] dark:hover:text-[#10B981] transition-colors w-fit"
                  >
                    <Mail className="w-4 h-4 shrink-0 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                    <span>{mail}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Guided 2-Step Form Card or Confirmation */}
          <div className="lg:col-span-7">
            {submittedRef ? (
              <div
                ref={confirmationRef}
                role="status"
                aria-live="polite"
                className="p-6 sm:p-10 rounded-xl bg-white dark:bg-[#1D2C24] border border-[#059669]/50 dark:border-[#10B981]/50"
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
                  <BrandNameText text={copy.confirmation.titlePrefix} />{' '}
                  <span className="uppercase italic">CAHMAC</span> {activeAgency.city}{' '}
                  {copy.confirmation.titleSuffix}
                </h3>
                <p className="quote-confirm-stagger mt-3 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                  <BrandNameText text={copy.confirmation.description} />
                </p>

                <div className="quote-confirm-stagger mt-6 p-4 sm:p-5 rounded-lg bg-[#F7FAF8] dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10 text-sm text-black dark:text-[#DDE7E1] font-mono whitespace-pre-wrap leading-relaxed">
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
                    className="px-4 py-3 text-base text-black dark:text-[#A2B3AA] hover:text-[#047857] dark:hover:text-[#F3F7F4] cursor-pointer transition-colors"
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
                className="relative p-6 sm:p-8 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10"
              >
                {/* Invisible anti-spam honeypot field */}
                <div
                  aria-hidden="true"
                  className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none"
                >
                  <label htmlFor="quote-website">Website</label>
                  <input
                    id="quote-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                {/* Compact Header Progress Bar */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-mono text-[#047857] dark:text-[#10B981] font-semibold tabular-nums">
                      {copy.stepLabel} {step} / 2 ·{' '}
                      <span className="font-sans text-black dark:text-[#F3F7F4]">
                        {step === 1 ? copy.step1Title : copy.step2Title}
                      </span>
                    </span>
                    <span className="text-black/70 dark:text-[#A2B3AA] hidden sm:inline">
                      {step === 1 ? copy.step1Subtitle : copy.step2Subtitle}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#EDF3EF] dark:bg-[#1A2821] overflow-hidden">
                    <div
                      style={{ transform: `scaleX(${step === 1 ? 0.5 : 1})` }}
                      className="h-full w-full origin-left rounded-full bg-[#059669] dark:bg-[#10B981] transition-transform duration-300 ease-out"
                    />
                  </div>
                </div>

                <div ref={stepPanelRef}>
                  {step === 1 ? (
                    <div className="space-y-6">
                      {/* 1A. Profile Toggle: Entreprise vs Particulier */}
                      <div>
                        <span className="block text-sm font-semibold text-black dark:text-[#F3F7F4] mb-2.5">
                          {copy.clientTypeLabel}
                        </span>
                        <div
                          role="radiogroup"
                          aria-label={copy.clientTypeLabel}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                        >
                          <button
                            type="button"
                            role="radio"
                            aria-checked={!isIndividual}
                            onClick={() => handleSelectClientType('company')}
                            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer min-h-[68px] ${
                              !isIndividual
                                ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981]'
                                : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 hover:border-[#0C1912]/30 dark:hover:border-white/25'
                            }`}
                          >
                            <Building2
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                !isIndividual
                                  ? 'text-[#047857] dark:text-[#10B981]'
                                  : 'text-black/70 dark:text-[#A2B3AA]'
                              }`}
                              aria-hidden="true"
                            />
                            <div>
                              <div className="font-semibold text-base text-black dark:text-[#F3F7F4] leading-snug">
                                {copy.clientTypes.company}
                              </div>
                              <div className="text-sm text-black/75 dark:text-[#A2B3AA] mt-0.5">
                                {copy.clientTypes.companyHint}
                              </div>
                            </div>
                          </button>

                          <button
                            type="button"
                            role="radio"
                            aria-checked={isIndividual}
                            onClick={() => handleSelectClientType('individual')}
                            className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-colors cursor-pointer min-h-[68px] ${
                              isIndividual
                                ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981]'
                                : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 hover:border-[#0C1912]/30 dark:hover:border-white/25'
                            }`}
                          >
                            <User
                              className={`w-5 h-5 shrink-0 mt-0.5 ${
                                isIndividual
                                  ? 'text-[#047857] dark:text-[#10B981]'
                                  : 'text-black/70 dark:text-[#A2B3AA]'
                              }`}
                              aria-hidden="true"
                            />
                            <div>
                              <div className="font-semibold text-base text-black dark:text-[#F3F7F4] leading-snug">
                                {copy.clientTypes.individual}
                              </div>
                              <div className="text-sm text-black/75 dark:text-[#A2B3AA] mt-0.5">
                                {copy.clientTypes.individualHint}
                              </div>
                            </div>
                          </button>
                        </div>
                      </div>

                      {/* 1B. Nearest Agency */}
                      <div>
                        <span className="block text-sm font-semibold text-black dark:text-[#F3F7F4] mb-2.5">
                          {copy.stepAgency}
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                          {agencies.map((agency) => {
                            const isActive = agency.id === selectedAgencyId;
                            const isHQ = agency.id === 'libreville';
                            return (
                              <button
                                key={agency.id}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => onChangeAgency(agency.id)}
                                className={`flex flex-col items-start p-3 rounded-lg border text-left transition-colors cursor-pointer min-h-[48px] ${
                                  isActive
                                    ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981]'
                                    : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 hover:border-[#0C1912]/30 dark:hover:border-white/25'
                                }`}
                              >
                                <span className="inline-flex items-center gap-1 font-semibold text-sm text-black dark:text-[#F3F7F4] whitespace-nowrap">
                                  <MapPin
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isActive
                                        ? 'text-[#047857] dark:text-[#10B981]'
                                        : 'text-black/50 dark:text-[#9DB0A5]'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span>{agency.city}</span>
                                </span>
                                <span className="text-xs text-black/65 dark:text-[#A2B3AA] mt-0.5 truncate w-full">
                                  {isHQ ? copy.headquartersBadge : agency.region}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* 1C. Services Selection (simplified per profile) */}
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <span className="text-sm font-semibold text-black dark:text-[#F3F7F4]">
                            {copy.stepDomains}
                          </span>
                          {totalSelectedCount > 0 && (
                            <span className="font-mono text-xs sm:text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                              {totalSelectedCount} {copy.selectedCountSuffix}
                            </span>
                          )}
                        </div>

                        {isIndividual ? (
                          <div className="space-y-3">
                            <button
                              type="button"
                              aria-pressed={isIndividualTrainingSelected}
                              onClick={() => onToggleService(individualTraining.id)}
                              className={`w-full flex items-center justify-between gap-4 p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                                isIndividualTrainingSelected
                                  ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981]'
                                  : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 hover:border-[#059669]/60'
                              }`}
                            >
                              <div className="flex items-start gap-3">
                                <GraduationCap
                                  className="w-5 h-5 shrink-0 mt-0.5 text-[#047857] dark:text-[#10B981]"
                                  aria-hidden="true"
                                />
                                <div>
                                  <div className="font-semibold text-base text-black dark:text-[#F3F7F4]">
                                    {individualTraining.title}
                                  </div>
                                  <div className="text-sm text-black/75 dark:text-[#A2B3AA] mt-0.5">
                                    {copy.individualFocusHint}
                                  </div>
                                </div>
                              </div>
                              <span
                                className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                  isIndividualTrainingSelected
                                    ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B]'
                                    : 'border-[#0C1912]/20 dark:border-white/20'
                                }`}
                                aria-hidden="true"
                              >
                                {isIndividualTrainingSelected && <Check className="w-4 h-4" />}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={() => setShowExtraForIndividual((prev) => !prev)}
                              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#047857] dark:text-[#10B981] hover:underline cursor-pointer"
                            >
                              <span>
                                {showExtraForIndividual
                                  ? copy.hideOtherDomains
                                  : copy.showOtherDomains}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  showExtraForIndividual ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>

                            {showExtraForIndividual && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                                {domains.map((domain) => {
                                  const active = selectedServices.includes(domain.id);
                                  return (
                                    <button
                                      key={domain.id}
                                      type="button"
                                      aria-pressed={active}
                                      onClick={() => onToggleService(domain.id)}
                                      className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium border text-left transition-colors cursor-pointer min-h-[44px] ${
                                        active
                                          ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981] text-black dark:text-[#F3F7F4]'
                                          : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 text-black dark:text-[#C7D3CC] hover:border-[#0C1912]/30 dark:hover:border-white/25'
                                      }`}
                                    >
                                      <span className="leading-snug">{domain.title}</span>
                                      <span
                                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                          active
                                            ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B]'
                                            : 'border-[#0C1912]/20 dark:border-white/20'
                                        }`}
                                        aria-hidden="true"
                                      >
                                        {active && <Check className="w-3 h-3" />}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {domains.map((domain) => {
                              const active = selectedServices.includes(domain.id);
                              return (
                                <button
                                  key={domain.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => onToggleService(domain.id)}
                                  className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium border text-left transition-colors cursor-pointer min-h-[44px] ${
                                    active
                                      ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981] text-black dark:text-[#F3F7F4]'
                                      : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 text-black dark:text-[#C7D3CC] hover:border-[#0C1912]/30 dark:hover:border-white/25'
                                  }`}
                                >
                                  <span className="leading-snug">{domain.title}</span>
                                  <span
                                    className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                      active
                                        ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B]'
                                        : 'border-[#0C1912]/20 dark:border-white/20'
                                    }`}
                                    aria-hidden="true"
                                  >
                                    {active && <Check className="w-3 h-3" />}
                                  </span>
                                </button>
                              );
                            })}

                            <button
                              type="button"
                              aria-pressed={customNeedSelected}
                              onClick={handleToggleCustomNeed}
                              className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-lg text-sm font-medium border text-left transition-colors cursor-pointer min-h-[44px] ${
                                customNeedSelected
                                  ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669] dark:border-[#10B981] text-black dark:text-[#F3F7F4]'
                                  : 'bg-[#F7FAF8] dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/10 text-black/80 dark:text-[#A2B3AA] hover:border-[#0C1912]/30 dark:hover:border-white/25'
                              }`}
                            >
                              <span className="leading-snug">{copy.customNeedOption}</span>
                              <span
                                className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                  customNeedSelected
                                    ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B]'
                                    : 'border-[#0C1912]/20 dark:border-white/20'
                                }`}
                                aria-hidden="true"
                              >
                                {customNeedSelected && <Check className="w-3 h-3" />}
                              </span>
                            </button>
                          </div>
                        )}

                        {errors.services && (
                          <p
                            className="mt-2.5 text-sm font-medium text-[#B45309] dark:text-[#F59E0B]"
                            role="alert"
                          >
                            {errors.services}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={handleGoToStep2}
                        className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-base transition-colors cursor-pointer min-h-[48px]"
                      >
                        <span>{copy.nextStepCta}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-5">
                      {/* Compact Step 1 Recap Strip */}
                      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10">
                        <div className="text-sm text-black dark:text-[#DDE7E1] min-w-0">
                          <span className="font-semibold text-[#047857] dark:text-[#10B981]">
                            {isIndividual
                              ? copy.clientTypes.individual
                              : copy.clientTypes.company}
                          </span>
                          <span aria-hidden="true" className="mx-2 text-black/40 dark:text-white/30">
                            ·
                          </span>
                          <span className="font-medium">{activeAgency.city}</span>
                          {selectedServiceLabels.length > 0 && (
                            <>
                              <span
                                aria-hidden="true"
                                className="mx-2 text-black/40 dark:text-white/30"
                              >
                                ·
                              </span>
                              <span className="text-black/80 dark:text-[#A2B3AA]">
                                {selectedServiceLabels.slice(0, 2).join(', ')}
                                {selectedServiceLabels.length > 2
                                  ? ` +${selectedServiceLabels.length - 2}`
                                  : ''}
                              </span>
                            </>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="text-sm font-semibold text-[#047857] dark:text-[#10B981] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                        >
                          {copy.editSelection}
                        </button>
                      </div>

                      {/* Essential Contact Fields */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {!isIndividual && (
                          <div>
                            <label
                              htmlFor="quote-company"
                              className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                            >
                              {copy.companyLabel}
                            </label>
                            <input
                              id="quote-company"
                              type="text"
                              autoComplete="organization"
                              value={company}
                              onChange={(e) => {
                                setCompany(e.target.value);
                                if (errors.company) {
                                  setErrors((prev) => ({ ...prev, company: undefined }));
                                }
                              }}
                              placeholder={copy.companyPlaceholder}
                              className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/50 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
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
                        )}

                        <div className={isIndividual ? 'sm:col-span-2' : ''}>
                          <label
                            htmlFor="quote-name"
                            className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                          >
                            {isIndividual ? copy.individualNameLabel : copy.nameLabel}
                          </label>
                          <input
                            id="quote-name"
                            type="text"
                            autoComplete="name"
                            value={contactName}
                            onChange={(e) => {
                              setContactName(e.target.value);
                              if (errors.contactName) {
                                setErrors((prev) => ({ ...prev, contactName: undefined }));
                              }
                            }}
                            placeholder={
                              isIndividual ? copy.individualNamePlaceholder : copy.namePlaceholder
                            }
                            className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/50 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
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
                            className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                          >
                            {copy.emailLabel}
                          </label>
                          <input
                            id="quote-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              if (errors.email) {
                                setErrors((prev) => ({ ...prev, email: undefined }));
                              }
                            }}
                            placeholder={copy.emailPlaceholder}
                            className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/50 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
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
                            className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                          >
                            {copy.phoneLabel}
                          </label>
                          <input
                            id="quote-phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            value={phone}
                            onChange={(e) => {
                              setPhone(e.target.value);
                              if (errors.phone) {
                                setErrors((prev) => ({ ...prev, phone: undefined }));
                              }
                            }}
                            placeholder={copy.phonePlaceholder}
                            className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/50 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] font-mono tabular-nums min-h-[44px]"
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

                        {!isIndividual && (
                          <>
                            <div>
                              <label
                                htmlFor="quote-sector"
                                className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                              >
                                {copy.sectorLabel}
                              </label>
                              <select
                                id="quote-sector"
                                value={selectedSector}
                                onChange={(e) => onChangeSector(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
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
                                className="block text-sm font-medium text-black dark:text-[#DDE7E1] mb-1.5"
                              >
                                {copy.volumeLabel}
                              </label>
                              <select
                                id="quote-volume"
                                value={participants}
                                onChange={(e) => setParticipants(e.target.value)}
                                className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] min-h-[44px]"
                              >
                                {copy.volumes.map((vol) => (
                                  <option key={vol} value={vol}>
                                    {vol}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="quote-details"
                            className="text-sm font-medium text-black dark:text-[#DDE7E1]"
                          >
                            {copy.detailsLabel}
                          </label>
                          <span className="text-xs text-black/60 dark:text-[#9DB0A5]">
                            {copy.optionalTag}
                          </span>
                        </div>
                        <textarea
                          id="quote-details"
                          rows={3}
                          value={details}
                          onChange={(e) => setDetails(e.target.value)}
                          placeholder={
                            isIndividual
                              ? copy.individualDetailsPlaceholder
                              : copy.detailsPlaceholder
                          }
                          className="w-full px-3.5 py-2.5 text-base rounded-lg bg-[#F7FAF8] dark:bg-[#1A2821] border border-[#0C1912]/15 dark:border-white/12 text-black dark:text-[#F3F7F4] placeholder:text-black/50 dark:placeholder:text-[#9DB0A5] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981]"
                        />
                      </div>

                      <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg border border-[#0C1912]/15 dark:border-white/15 bg-[#F7FAF8] dark:bg-[#1A2821] hover:bg-[#EDF3EF] dark:hover:bg-white/5 text-black dark:text-[#F3F7F4] font-medium text-base transition-colors cursor-pointer min-h-[48px]"
                        >
                          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                          <span>{copy.backStepCta}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-base transition-colors cursor-pointer disabled:opacity-75 min-h-[48px]"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {copy.submitPrefix} {activeAgency.city}
                          </span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
