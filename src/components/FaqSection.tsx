import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, HelpCircle } from 'lucide-react';
import { FaqCategory, LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';

gsap.registerPlugin(ScrollTrigger);

interface FaqSectionProps {
  copy: LocalizedContent['faq'];
  onRequestQuote: () => void;
}

export function FaqSection({ copy, onRequestQuote }: FaqSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<FaqCategory>('all');
  const [openIds, setOpenIds] = useState<string[]>(() =>
    copy.items[0] ? [copy.items[0].id] : []
  );

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.faq-item-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.55,
        stagger: 0.07,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '.faq-list-container',
          start: 'top 84%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return copy.items;
    return copy.items.filter((item) => item.category === activeCategory);
  }, [activeCategory, copy.items]);

  const allVisibleOpen =
    filteredItems.length > 0 && filteredItems.every((item) => openIds.includes(item.id));

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleAll = () => {
    if (allVisibleOpen) {
      const visibleSet = new Set(filteredItems.map((i) => i.id));
      setOpenIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      setOpenIds((prev) => Array.from(new Set([...prev, ...filteredItems.map((i) => i.id)])));
    }
  };

  const handleCategoryChange = (cat: FaqCategory) => {
    setActiveCategory(cat);
    const matching =
      cat === 'all' ? copy.items : copy.items.filter((item) => item.category === cat);
    if (matching.length > 0 && !matching.some((item) => openIds.includes(item.id))) {
      setOpenIds((prev) => [...prev, matching[0].id]);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 340);
    return () => window.clearTimeout(timer);
  }, [openIds, activeCategory]);

  return (
    <section
      id="faq"
      ref={sectionRef}
      aria-labelledby="faq-heading"
      className="relative py-12 sm:py-16 bg-[#F2F7F4] dark:bg-[#14201A] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Sticky Summary & Category Controls */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#047857] dark:text-[#10B981] mb-2">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>{copy.kicker}</span>
            </p>
            <h2
              id="faq-heading"
              className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance"
            >
              <BrandNameText text={copy.headline} />
            </h2>
            <p className="mt-3 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
              <BrandNameText text={copy.subtitle} />
            </p>

            {/* Category Filter Pills */}
            <div
              role="tablist"
              aria-label={copy.kicker}
              className="mt-6 flex flex-wrap gap-2"
            >
              {copy.categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B] font-semibold'
                        : 'bg-white dark:bg-[#1A2821] border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#C7D3CC] hover:border-[#059669]/50 dark:hover:border-[#10B981]/50'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-5 border-t border-[#0C1912]/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleToggleAll}
                className="text-sm font-semibold text-[#047857] dark:text-[#10B981] hover:underline cursor-pointer"
              >
                {allVisibleOpen ? copy.collapseAll : copy.expandAll}
              </button>

              <button
                type="button"
                onClick={onRequestQuote}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#059669] hover:bg-[#047857] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                <span>{copy.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Right Expandable Accordion List */}
          <div className="faq-list-container lg:col-span-7 space-y-3">
            {filteredItems.map((item, idx) => {
              const isOpen = openIds.includes(item.id);
              const panelId = `faq-panel-${item.id}`;
              const triggerId = `faq-trigger-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`faq-item-reveal rounded-xl border transition-colors duration-200 overflow-hidden ${
                    isOpen
                      ? 'bg-white dark:bg-[#1B2C23] border-[#059669]/55 dark:border-[#10B981]/55'
                      : 'bg-white dark:bg-[#18261F] border-[#0C1912]/10 dark:border-white/12 hover:border-[#0C1912]/25 dark:hover:border-white/25'
                  }`}
                >
                  <button
                    id={triggerId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#059669] dark:focus-visible:ring-[#10B981]"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-xs font-semibold text-[#047857] dark:text-[#10B981] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className="text-xs font-medium uppercase tracking-wider text-[#047857] dark:text-[#10B981]">
                          {item.categoryLabel}
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold text-black dark:text-[#F3F7F4] leading-snug">
                        <BrandNameText text={item.question} />
                      </h3>
                    </div>

                    <span
                      className={`mt-1 w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#059669] dark:bg-[#10B981] border-[#059669] dark:border-[#10B981] text-white dark:text-[#06110B]'
                          : 'bg-[#F7FAF8] dark:bg-[#121C17] border-[#0C1912]/12 dark:border-white/12 text-black dark:text-[#F3F7F4]'
                      }`}
                      aria-hidden="true"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>

                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={triggerId}
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-0">
                        <div className="pt-4 border-t border-[#0C1912]/10 dark:border-white/10 text-base text-black dark:text-[#D6E1DB] leading-relaxed">
                          <BrandNameText text={item.answer} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
