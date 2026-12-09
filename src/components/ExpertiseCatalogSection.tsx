import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Check, GraduationCap, Plus, Search } from 'lucide-react';
import { ExpertiseCategory, ExpertiseDomain, getRealImageObjectClass } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface ExpertiseCatalogSectionProps {
  copy: LocalizedContent['expertise'];
  selectedServices: string[];
  onToggleService: (serviceId: string) => void;
  onProceedToQuote: () => void;
}

const IMAGE_CYCLE_INTERVAL_MS = 3800;

function DomainCardMedia({ domain }: { domain: ExpertiseDomain }) {
  const gallery = domain.images && domain.images.length > 1 ? domain.images : [domain.image];
  const hasMultiple = gallery.length > 1;
  const [activeSlide, setActiveSlide] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!hasMultiple || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % gallery.length);
    }, IMAGE_CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [hasMultiple, paused, gallery.length]);

  if (!hasMultiple) {
    return (
      <div className="relative aspect-[4/3] overflow-hidden bg-[#121C17]">
        <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
          <ResilientImage
            src={domain.image}
            alt={domain.imageAlt}
            loading="eager"
            className={`w-full h-full ${getRealImageObjectClass(domain.image)}`}
          />
        </div>
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 bg-gradient-to-t from-[#1D2C24] via-transparent to-transparent pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div
      className="relative aspect-[4/3] overflow-hidden bg-[#121C17]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative w-full h-full transition-transform duration-500 group-hover:scale-105">
        {gallery.map((src, idx) => {
          const isVisible = idx === activeSlide;
          return (
            <div
              key={src}
              aria-hidden={!isVisible}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isVisible ? 'opacity-100 z-[1]' : 'opacity-0 z-0'
              }`}
            >
              <ResilientImage
                src={src}
                alt={`${domain.imageAlt} (${idx + 1}/${gallery.length})`}
                loading="eager"
                className={`w-full h-full ${getRealImageObjectClass(src)}`}
              />
            </div>
          );
        })}
      </div>

      <div
        aria-hidden="true"
        className="hidden dark:block absolute inset-0 z-[2] bg-gradient-to-t from-[#1D2C24] via-transparent to-transparent pointer-events-none"
      />

      {/* Minimal interactive slide dots */}
      <div className="absolute bottom-2.5 right-3 z-[3] flex items-center gap-1.5 px-2 py-1 rounded-full bg-[#121C17]/65 backdrop-blur-sm border border-white/15">
        {gallery.map((src, idx) => {
          const isCurrent = idx === activeSlide;
          return (
            <button
              key={src}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setActiveSlide(idx);
              }}
              aria-label={`${domain.title} — ${idx + 1}/${gallery.length}`}
              aria-pressed={isCurrent}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                isCurrent ? 'w-4 bg-[#10B981]' : 'w-1.5 bg-white/50 hover:bg-white/80'
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}

export function ExpertiseCatalogSection({
  copy,
  selectedServices,
  onToggleService,
  onProceedToQuote,
}: ExpertiseCatalogSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const initialDomainsTweenRef = useRef<gsap.core.Tween | null>(null);
  const hasMountedFilterRef = useRef(false);
  const [activeCategory, setActiveCategory] = useState<ExpertiseCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredDomains = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return copy.domains.filter((domain) => {
      const matchesCat = activeCategory === 'all' || domain.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        domain.title.toLowerCase().includes(q) ||
        domain.summary.toLowerCase().includes(q) ||
        domain.items.some((item) => item.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery, copy.domains]);

  const showIndividualTraining = useMemo(() => {
    const matchesCat = activeCategory === 'all' || activeCategory === 'formations';
    if (!matchesCat) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      copy.individualTraining.title.toLowerCase().includes(q) ||
      copy.individualTraining.kicker.toLowerCase().includes(q) ||
      copy.individualTraining.summary.toLowerCase().includes(q) ||
      copy.individualTraining.highlights.some((h) => h.toLowerCase().includes(q))
    );
  }, [activeCategory, searchQuery, copy.individualTraining]);

  const isIndividualSelected = selectedServices.includes(copy.individualTraining.id);

  // Initial scroll reveal without leaving cards stuck invisible or fighting CSS transitions
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const gridEl = sectionRef.current?.querySelector('.exp-domains-grid');
      if (gridEl) {
        initialDomainsTweenRef.current = gsap.from('.exp-domain-card', {
          y: 22,
          opacity: 0,
          duration: 0.55,
          stagger: 0.05,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: gridEl,
            start: 'top 94%',
            once: true,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
          },
        });
      }

      const isoEl = sectionRef.current?.querySelector('.exp-iso-grid');
      if (isoEl) {
        gsap.from('.exp-iso-card', {
          y: 20,
          opacity: 0,
          duration: 0.55,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: isoEl,
            start: 'top 94%',
            once: true,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
          },
        });
      }
    }, sectionRef);

    return () => {
      initialDomainsTweenRef.current = null;
      ctx.revert();
    };
  }, []);

  // Re-reveal visible cards cleanly when filtering or searching and refresh downstream ScrollTriggers
  useEffect(() => {
    if (!hasMountedFilterRef.current) {
      hasMountedFilterRef.current = true;
      return;
    }

    if (initialDomainsTweenRef.current) {
      initialDomainsTweenRef.current.scrollTrigger?.kill();
      initialDomainsTweenRef.current.kill();
      initialDomainsTweenRef.current = null;
    }

    const cards = sectionRef.current?.querySelectorAll('.exp-domain-card');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (cards && cards.length > 0) {
      gsap.killTweensOf(cards);
      if (prefersReducedMotion) {
        gsap.set(cards, { clearProps: 'transform,opacity' });
      } else {
        gsap.fromTo(
          cards,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.34,
            stagger: 0.035,
            ease: 'power2.out',
            clearProps: 'transform,opacity',
            overwrite: 'auto',
          }
        );
      }
    }

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [activeCategory, searchQuery]);

  // Refresh downstream ScrollTriggers when selection summary banner mounts/unmounts
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [selectedServices.length]);

  return (
    <section
      id="expertises"
      ref={sectionRef}
      className="relative py-12 sm:py-16 bg-[#EDF3EF] dark:bg-[#16221C] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-7 border-b border-[#0C1912]/10 dark:border-white/10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
              {copy.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
              {copy.headline}
            </h2>
          </div>

          <p className="text-base sm:text-lg text-black dark:text-[#A2B3AA] max-w-md">
            {copy.subtitle}
          </p>
        </div>

        {/* Filter Bar + Search Control */}
        <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label={copy.kicker}
            className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10"
          >
            {copy.categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-3.5 py-2 text-sm sm:text-[15px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
                      : 'text-black dark:text-[#A2B3AA] hover:text-black dark:hover:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-black dark:text-[#6E8177] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              aria-label={copy.searchAria}
              className="w-full pl-10 pr-4 py-2.5 text-base rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/12 dark:border-white/10 text-black dark:text-[#F3F7F4] placeholder:text-black/60 dark:placeholder:text-[#6E8177] focus:outline-none focus:border-[#059669] dark:focus:border-[#10B981] transition-colors"
            />
          </div>
        </div>

        {/* Selection Summary Banner */}
        {selectedServices.length > 0 && (
          <div className="mt-6 p-4 rounded-xl bg-[#ECFDF5] dark:bg-[#1B3126] border border-[#059669]/35 dark:border-[#10B981]/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-base text-black dark:text-[#F3F7F4]">
              <span className="font-mono font-semibold text-[#047857] dark:text-[#10B981] tabular-nums mr-2">
                {selectedServices.length}
              </span>
              {selectedServices.length > 1 ? copy.selectedPlural : copy.selectedSingular}
            </div>
            <button
              type="button"
              onClick={onProceedToQuote}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{copy.finalizeQuote}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {/* Domains Grid */}
        {filteredDomains.length === 0 && !showIndividualTraining ? (
          <div className="mt-12 p-12 rounded-xl border border-[#0C1912]/10 dark:border-white/10 bg-white dark:bg-[#121C17] text-center">
            <p className="text-lg font-semibold text-black dark:text-[#F3F7F4]">
              {copy.emptyPrefix} « {searchQuery} ».
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="mt-4 px-4 py-2 text-base font-medium text-[#047857] dark:text-[#10B981] border border-[#059669]/40 dark:border-[#10B981]/40 rounded-lg hover:bg-[#059669]/10 dark:hover:bg-[#10B981]/10 transition-colors cursor-pointer"
            >
              {copy.resetFilters}
            </button>
          </div>
        ) : (
          <>
            {filteredDomains.length > 0 && (
              <div className="exp-domains-grid mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredDomains.map((domain) => {
                  const isSelected = selectedServices.includes(domain.id);
                  return (
                    <article
                      key={domain.id}
                      className={`exp-domain-card group rounded-xl border transition-colors duration-200 flex flex-col justify-between overflow-hidden ${
                        isSelected
                          ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/60 dark:border-[#10B981]/60'
                          : 'bg-white dark:bg-[#1D2C24] border-[#0C1912]/10 dark:border-white/12 hover:border-[#0C1912]/25 dark:hover:border-white/25'
                      }`}
                    >
                      <div>
                        <DomainCardMedia domain={domain} />

                        <div className="p-6">
                          <div className="flex items-center justify-between text-sm text-black dark:text-[#A2B3AA] mb-2">
                            <span>{domain.categoryLabel}</span>
                            <span className="font-mono text-[#047857] dark:text-[#10B981] tabular-nums">
                              {domain.index} / 09
                            </span>
                          </div>

                          <h3 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                            {domain.title}
                          </h3>
                          <p className="mt-2 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                            <BrandNameText text={domain.summary} />
                          </p>

                          <ul className="mt-5 pt-4 border-t border-[#0C1912]/10 dark:border-white/8 space-y-2">
                            {domain.items.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2.5 text-base text-black dark:text-[#DDE7E1]"
                              >
                                <Check
                                  className="w-4 h-4 text-[#047857] dark:text-[#10B981] shrink-0 mt-1"
                                  aria-hidden="true"
                                />
                                <span>
                                  <BrandNameText text={item} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="px-6 pb-6 pt-2">
                        <button
                          type="button"
                          onClick={() => onToggleService(domain.id)}
                          className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm sm:text-base font-semibold transition-colors duration-150 cursor-pointer ${
                            isSelected
                              ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] hover:bg-[#047857] dark:hover:bg-[#34D399]'
                              : 'bg-[#F7FAF8] dark:bg-[#121C17] text-black dark:text-[#F3F7F4] border border-[#0C1912]/15 dark:border-white/15 hover:border-[#059669] dark:hover:border-[#10B981]/60 hover:text-[#047857] dark:hover:text-[#10B981]'
                          }`}
                        >
                          {isSelected ? (
                            <>
                              <Check className="w-4 h-4" aria-hidden="true" />
                              <span>{copy.addedToQuote}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4" aria-hidden="true" />
                              <span>{copy.addToQuote}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Dedicated Individual Training Highlight: Formation initiale QHSE */}
            {showIndividualTraining && (
              <div
                className={`mt-8 rounded-xl border transition-colors duration-200 overflow-hidden ${
                  isIndividualSelected
                    ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/60 dark:border-[#10B981]/60'
                    : 'bg-white dark:bg-[#1D2C24] border-[#0C1912]/12 dark:border-white/14'
                }`}
              >
                <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-4 relative aspect-[4/3] lg:aspect-auto lg:min-h-[280px] bg-[#121C17] overflow-hidden">
                    <ResilientImage
                      src={copy.individualTraining.image}
                      alt={copy.individualTraining.imageAlt}
                      loading="eager"
                      className={`lg:absolute lg:inset-0 w-full h-full ${getRealImageObjectClass(copy.individualTraining.image)}`}
                    />
                    <div
                      aria-hidden="true"
                      className="hidden lg:block absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-black/15 pointer-events-none"
                    />
                  </div>

                  <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 mb-2">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#047857] dark:text-[#10B981]">
                          <GraduationCap className="w-4 h-4" aria-hidden="true" />
                          <span>{copy.individualTraining.kicker}</span>
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#047857] dark:text-[#10B981] tracking-wide">
                          · {copy.individualTraining.badge}
                        </span>
                      </div>

                      <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
                        {copy.individualTraining.title}
                      </h3>
                      <p className="mt-2 text-base text-black dark:text-[#C7D3CC] leading-relaxed">
                        <BrandNameText text={copy.individualTraining.summary} />
                      </p>

                      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {copy.individualTraining.highlights.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-base text-black dark:text-[#DDE7E1]"
                          >
                            <Check
                              className="w-4 h-4 text-[#047857] dark:text-[#10B981] shrink-0 mt-1"
                              aria-hidden="true"
                            />
                            <span>
                              <BrandNameText text={item} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleService(copy.individualTraining.id)}
                        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-sm sm:text-base font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                          isIndividualSelected
                            ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] hover:bg-[#047857] dark:hover:bg-[#34D399]'
                            : 'bg-[#F7FAF8] dark:bg-[#121C17] text-black dark:text-[#F3F7F4] border border-[#0C1912]/15 dark:border-white/15 hover:border-[#059669] dark:hover:border-[#10B981]/60 hover:text-[#047857] dark:hover:text-[#10B981]'
                        }`}
                      >
                        {isIndividualSelected ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>{copy.individualTraining.ctaSelected}</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>{copy.individualTraining.ctaSelect}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* Dedicated ISO Certification Architecture Strip */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
                {copy.isoKicker}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
                {copy.isoTitle}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => {
                if (!selectedServices.includes('certification-conformite')) {
                  onToggleService('certification-conformite');
                }
                onProceedToQuote();
              }}
              className="text-base font-medium text-[#047857] dark:text-[#10B981] hover:text-[#059669] dark:hover:text-[#34D399] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>{copy.isoAction}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="exp-iso-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.isoStandards.map((iso) => (
              <div
                key={iso.code}
                className="exp-iso-card p-6 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/10"
              >
                <div className="flex items-center justify-between mb-4">
                  <span
                    className="font-mono text-lg sm:text-xl font-bold tabular-nums"
                    style={{ color: iso.colorHex }}
                  >
                    {iso.code}
                  </span>
                  <span className="font-mono text-sm text-black dark:text-[#6E8177]">
                    {copy.isoBadge}
                  </span>
                </div>
                <h4 className="font-display text-lg font-semibold text-black dark:text-[#F3F7F4]">
                  {iso.title}
                </h4>
                <p className="mt-2 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                  {iso.scope}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
