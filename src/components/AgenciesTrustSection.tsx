import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, Mail, MapPin, Pause, Phone, Play } from 'lucide-react';
import { AgencyLocation } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface AgenciesTrustSectionProps {
  copy: LocalizedContent['agenciesTrust'];
  selectedAgencyId: AgencyLocation['id'];
  onSelectAgencyForQuote: (agencyId: AgencyLocation['id']) => void;
}

const AGENCY_CYCLE_DURATION_SEC = 5;

export function AgenciesTrustSection({
  copy,
  selectedAgencyId,
  onSelectAgencyForQuote,
}: AgenciesTrustSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const agencySpotlightRef = useRef<HTMLDivElement>(null);
  const agencyImageRef = useRef<HTMLDivElement>(null);
  const agencyDetailsRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const accreditationTrackRef = useRef<HTMLDivElement>(null);
  const accreditationMarqueeTweenRef = useRef<gsap.core.Tween | null>(null);
  const clientsTrackRef = useRef<HTMLDivElement>(null);
  const clientsMarqueeTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeAgencyId, setActiveAgencyId] = useState<AgencyLocation['id']>(selectedAgencyId);
  const [inView, setInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    setActiveAgencyId(selectedAgencyId);
  }, [selectedAgencyId]);

  const activeIndex = Math.max(
    0,
    copy.agencies.findIndex((a) => a.id === activeAgencyId)
  );
  const activeAgency = copy.agencies[activeIndex] || copy.agencies[0];

  const advanceNextAgency = useCallback(() => {
    setActiveAgencyId((prevId) => {
      const idx = copy.agencies.findIndex((a) => a.id === prevId);
      const nextIdx = (idx + 1) % copy.agencies.length;
      return copy.agencies[nextIdx].id;
    });
  }, [copy.agencies]);

  // Scroll-triggered reveals & viewport tracking for the agencies spotlight
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from('.agency-tab-reveal', {
          y: 14,
          opacity: 0,
          duration: 0.5,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.agencies-tablist',
            start: 'top 86%',
            once: true,
          },
        });

        if (accreditationTrackRef.current) {
          accreditationMarqueeTweenRef.current = gsap.to(accreditationTrackRef.current, {
            xPercent: -50,
            duration: 24,
            ease: 'none',
            repeat: -1,
          });
        }

        if (clientsTrackRef.current) {
          clientsMarqueeTweenRef.current = gsap.to(clientsTrackRef.current, {
            xPercent: -50,
            duration: 42,
            ease: 'none',
            repeat: -1,
          });
        }

        gsap.from('.partner-card-reveal', {
          y: 22,
          opacity: 0,
          duration: 0.6,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.partners-list',
            start: 'top 85%',
            once: true,
          },
        });

        gsap.from('.partner-logo-reveal', {
          scale: 0.9,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          delay: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.partners-list',
            start: 'top 85%',
            once: true,
          },
        });
      }

      if (agencySpotlightRef.current) {
        ScrollTrigger.create({
          trigger: agencySpotlightRef.current,
          start: 'top 85%',
          end: 'bottom 15%',
          onEnter: () => setInView(true),
          onEnterBack: () => setInView(true),
          onLeave: () => setInView(false),
          onLeaveBack: () => setInView(false),
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // GSAP cross-transition whenever the active agency switches
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (agencyImageRef.current) {
        gsap.fromTo(
          agencyImageRef.current,
          { scale: 1.06, opacity: 0.55 },
          { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' }
        );
      }

      if (agencyDetailsRef.current) {
        gsap.fromTo(
          agencyDetailsRef.current.children,
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.05, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeAgencyId]);

  // GSAP-driven sequential progress bar advancing agencies one by one
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    progressTweenRef.current?.kill();

    if (prefersReducedMotion || !inView || isPaused || !progressBarRef.current) {
      if (progressBarRef.current) {
        gsap.set(progressBarRef.current, { scaleX: 0 });
      }
      return;
    }

    const tween = gsap.fromTo(
      progressBarRef.current,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: AGENCY_CYCLE_DURATION_SEC,
        ease: 'none',
        onComplete: advanceNextAgency,
      }
    );

    if (isHovered) {
      tween.pause();
    }

    progressTweenRef.current = tween;

    return () => {
      tween.kill();
    };
  }, [activeAgencyId, inView, isPaused, advanceNextAgency]);

  // Pause/resume smoothly on hover without resetting elapsed progress
  useEffect(() => {
    if (!progressTweenRef.current || isPaused) return;
    if (isHovered) {
      progressTweenRef.current.pause();
    } else {
      progressTweenRef.current.resume();
    }
  }, [isHovered, isPaused]);

  return (
    <section
      id="agences"
      ref={sectionRef}
      className="relative py-12 sm:py-16 bg-[#F7FAF8] dark:bg-[#121C17] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* National Coverage Header */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-7">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
                {copy.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
                {copy.headline}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label={copy.tabAria}
              className="agencies-tablist flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10"
            >
              {copy.agencies.map((agency, idx) => {
                const isActive = agency.id === activeAgency.id;
                return (
                  <button
                    key={agency.id}
                    role="tab"
                    aria-selected={isActive}
                    type="button"
                    onClick={() => setActiveAgencyId(agency.id)}
                    className={`agency-tab-reveal px-3.5 py-2 text-sm sm:text-[15px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-2 ${
                      isActive
                        ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
                        : 'text-black dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive
                          ? 'text-white/90 dark:text-[#06110B]/80'
                          : 'text-[#047857] dark:text-[#10B981]'
                      }`}
                    >
                      0{idx + 1}
                    </span>
                    <span>{agency.city}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive & Sequential Auto-Advancing Agency Spotlight */}
          <div
            ref={agencySpotlightRef}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch"
          >
            <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-[#0C1912]/10 dark:border-white/12 min-h-[300px] sm:min-h-[400px] bg-[#1D2C24]">
              <div ref={agencyImageRef} className="absolute inset-0 will-change-transform">
                <ResilientImage
                  src={activeAgency.image}
                  alt={`${
                    activeAgency.id === 'libreville'
                      ? copy.headquartersPrefix
                      : copy.agencyPrefix
                  } ${activeAgency.city}`}
                  className="w-full h-full object-cover"
                  fallbackLabel={`CAHMAC · ${activeAgency.city}`}
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#121C17] via-[#121C17]/20 to-transparent"
              />

              {/* Top-right Agency Counter + Play/Pause Control */}
              <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                <span className="px-2.5 py-1 rounded-md bg-[#121C17]/75 backdrop-blur-md border border-white/15 font-mono text-sm text-[#F3F7F4] tabular-nums">
                  0{activeIndex + 1} / 0{copy.agencies.length}
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaused((prev) => !prev)}
                  aria-label={isPaused ? copy.playLabel : copy.pauseLabel}
                  className="w-8 h-8 rounded-md bg-[#121C17]/75 backdrop-blur-md border border-white/15 text-[#F3F7F4] hover:border-[#10B981]/60 flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isPaused ? (
                    <Play className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                  ) : (
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-6 flex flex-wrap items-center justify-between gap-2 z-10">
                <div className="flex items-center gap-2 text-sm sm:text-base font-medium text-[#F3F7F4]">
                  <MapPin className="w-4 h-4 text-[#10B981]" aria-hidden="true" />
                  <span>
                    <span className="uppercase italic">CAHMAC</span> {activeAgency.city} ·{' '}
                    {activeAgency.region}
                  </span>
                </div>
                <span className="text-sm text-[#D6E1DB]">{activeAgency.role}</span>
              </div>

              {/* GSAP Sequential Progress Line */}
              <div
                aria-hidden="true"
                className="absolute bottom-0 inset-x-0 h-[3px] bg-white/15 z-20"
              >
                <div
                  ref={progressBarRef}
                  style={{ transform: 'scaleX(0)' }}
                  className="h-full w-full origin-left bg-[#10B981] will-change-transform"
                />
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-8 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 flex flex-col justify-between">
              <div ref={agencyDetailsRef}>
                <p className="text-sm font-medium text-[#047857] dark:text-[#10B981]">
                  {activeAgency.role}
                </p>
                <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
                  {activeAgency.id === 'libreville'
                    ? copy.headquartersPrefix
                    : copy.agencyPrefix}{' '}
                  {activeAgency.city}
                </h3>
                <p className="mt-4 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
                  {activeAgency.summary}
                </p>

                <div className="mt-6 pt-5 border-t border-[#0C1912]/10 dark:border-white/10">
                  <p className="text-sm font-medium text-black dark:text-[#6E8177] mb-3">
                    {copy.zonePriorities}
                  </p>
                  <ul className="space-y-2">
                    {activeAgency.servicesHighlight.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2.5 text-base text-black dark:text-[#DDE7E1]"
                      >
                        <Check
                          className="w-4 h-4 text-[#047857] dark:text-[#10B981] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-5 border-t border-[#0C1912]/10 dark:border-white/10 space-y-2 text-base text-black dark:text-[#A2B3AA]">
                  <div className="flex items-center gap-2.5 font-mono tabular-nums">
                    <Phone
                      className="w-4 h-4 text-[#047857] dark:text-[#10B981]"
                      aria-hidden="true"
                    />
                    <span>{activeAgency.phones.join(' / ')}</span>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Mail
                      className="w-4 h-4 text-[#047857] dark:text-[#10B981] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <span className="break-all">{activeAgency.emails.join(' / ')}</span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectAgencyForQuote(activeAgency.id)}
                className="mt-6 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                <span>
                  {activeAgency.id === 'libreville'
                    ? copy.ctaHeadquartersPrefix
                    : copy.ctaPrefix}{' '}
                  {activeAgency.city}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 4 Official Accreditations — GSAP Marquee ("Bande Passante") */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <div className="mb-6">
            <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
              {copy.accreditationsKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
              {copy.accreditationsTitle}
            </h3>
          </div>

          <div
            className="relative overflow-hidden py-1"
            onMouseEnter={() => accreditationMarqueeTweenRef.current?.pause()}
            onMouseLeave={() => accreditationMarqueeTweenRef.current?.resume()}
          >
            {/* Left & right soft edge fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#F7FAF8] dark:from-[#121C17] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#F7FAF8] dark:from-[#121C17] to-transparent"
            />

            <div
              ref={accreditationTrackRef}
              className={
                reducedMotion
                  ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5'
                  : 'flex w-max will-change-transform'
              }
            >
              {(reducedMotion ? [0] : [0, 1]).map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                  className={
                    reducedMotion
                      ? 'contents'
                      : 'flex items-stretch gap-5 pr-5 shrink-0'
                  }
                >
                  {copy.accreditations.map((acc) => {
                    const isCircularLogo = acc.acronym === 'AGANOR';
                    return (
                      <div
                        key={`${dupIndex}-${acc.acronym}`}
                        className={`${
                          reducedMotion ? 'w-full' : 'w-[275px] sm:w-[320px] shrink-0'
                        } p-5 sm:p-6 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 hover:border-[#059669]/45 dark:hover:border-[#10B981]/45 transition-colors flex flex-col justify-between gap-4`}
                      >
                        <div>
                          {acc.logo && (
                            <div className="h-24 w-full rounded-lg bg-white border border-[#0C1912]/10 dark:border-transparent px-4 py-2.5 flex items-center justify-center overflow-hidden mb-4">
                              {isCircularLogo ? (
                                <div className="w-[76px] h-[76px] rounded-full overflow-hidden flex items-center justify-center bg-white">
                                  <ResilientImage
                                    src={acc.logo}
                                    alt={`Logo ${acc.acronym}`}
                                    className="w-full h-full object-cover scale-[1.04]"
                                    fallbackLabel={acc.acronym}
                                  />
                                </div>
                              ) : (
                                <ResilientImage
                                  src={acc.logo}
                                  alt={`Logo ${acc.acronym}`}
                                  className="max-h-full max-w-full object-contain"
                                  fallbackLabel={acc.acronym}
                                />
                              )}
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-xl sm:text-2xl font-bold text-[#047857] dark:text-[#10B981]">
                              {acc.acronym}
                            </span>
                          </div>
                          <p className="mt-1.5 text-base font-semibold text-black dark:text-[#F3F7F4] leading-snug">
                            {acc.fullName}
                          </p>
                        </div>

                        <p className="text-sm text-black dark:text-[#A2B3AA] leading-relaxed">
                          {acc.scope}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Clients — GSAP Marquee ("Bande Défilante") */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <div className="mb-6">
            <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
              {copy.clientsKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
              {copy.clientsTitle}
            </h3>
          </div>

          <div
            className="relative overflow-hidden py-1"
            onMouseEnter={() => clientsMarqueeTweenRef.current?.pause()}
            onMouseLeave={() => clientsMarqueeTweenRef.current?.resume()}
          >
            {/* Left & right soft edge fades */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-20 z-10 bg-gradient-to-r from-[#F7FAF8] dark:from-[#121C17] to-transparent"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-20 z-10 bg-gradient-to-l from-[#F7FAF8] dark:from-[#121C17] to-transparent"
            />

            <div
              ref={clientsTrackRef}
              className={
                reducedMotion
                  ? 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4'
                  : 'flex w-max will-change-transform'
              }
            >
              {(reducedMotion ? [0] : [0, 1]).map((dupIndex) => (
                <div
                  key={dupIndex}
                  aria-hidden={dupIndex === 1}
                  className={
                    reducedMotion
                      ? 'contents'
                      : 'flex items-stretch gap-5 pr-5 shrink-0'
                  }
                >
                  {copy.clients.map((client) => (
                    <div
                      key={`${dupIndex}-${client.name}`}
                      className={`${
                        reducedMotion ? 'w-full' : 'w-[215px] sm:w-[240px] shrink-0'
                      } p-4 sm:p-5 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 hover:border-[#059669]/40 dark:hover:border-[#10B981]/40 transition-colors flex flex-col justify-between gap-3.5`}
                    >
                      {client.logo ? (
                        <div className="h-16 w-full rounded-lg bg-white border border-[#0C1912]/10 dark:border-transparent px-3 py-2 flex items-center justify-center overflow-hidden">
                          <ResilientImage
                            src={client.logo}
                            alt={`Logo ${client.name}`}
                            className="max-h-full max-w-full object-contain"
                            fallbackLabel={client.name}
                          />
                        </div>
                      ) : (
                        <div className="h-16 w-full rounded-lg bg-[#EDF3EF] dark:bg-[#203028] border border-[#0C1912]/10 dark:border-white/10 px-3 flex items-center justify-center">
                          <span className="font-display font-bold text-base text-[#047857] dark:text-[#10B981] tracking-tight text-center">
                            {client.name}
                          </span>
                        </div>
                      )}

                      <div>
                        <div className="font-display font-bold text-base text-black dark:text-[#F3F7F4] truncate">
                          {client.name}
                        </div>
                        <div className="mt-0.5 text-sm text-black dark:text-[#A2B3AA] truncate">
                          {client.sector}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* International Partners */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <div className="mb-6">
            <p className="text-sm font-medium text-[#B45309] dark:text-[#F59E0B] mb-2">
              {copy.partnersKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
              {copy.partnersTitle}
            </h3>
          </div>

          <div className="partners-list grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {copy.partners.map((partner) => (
              <div
                key={partner.name}
                className="partner-card-reveal p-4 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/10 hover:border-[#059669]/35 dark:hover:border-[#10B981]/35 transition-colors flex items-center justify-between gap-3.5"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {partner.logo ? (
                    <div className="partner-logo-reveal w-20 h-12 rounded-lg bg-white border border-[#0C1912]/10 dark:border-transparent px-2 py-1.5 flex items-center justify-center shrink-0 overflow-hidden will-change-transform">
                      <ResilientImage
                        src={partner.logo}
                        alt={`Logo ${partner.name}`}
                        className="max-h-full max-w-full object-contain"
                        fallbackLabel={partner.name}
                      />
                    </div>
                  ) : (
                    <div className="partner-logo-reveal w-20 h-12 rounded-lg bg-[#EDF3EF] dark:bg-[#203028] border border-[#0C1912]/10 dark:border-white/10 px-2 flex items-center justify-center shrink-0 will-change-transform">
                      <span className="font-display font-bold text-xs text-[#B45309] dark:text-[#F59E0B] tracking-tight text-center leading-tight">
                        {partner.name}
                      </span>
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="font-display font-semibold text-base text-black dark:text-[#F3F7F4] truncate">
                      {partner.name}
                    </p>
                    <p className="text-sm text-black dark:text-[#A2B3AA] truncate">
                      {partner.specialty}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] shrink-0">
                  {partner.country}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
