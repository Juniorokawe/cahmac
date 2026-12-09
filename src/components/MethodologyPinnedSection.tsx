import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LocalizedContent } from '../i18n/translations';

gsap.registerPlugin(ScrollTrigger);

interface MethodologyPinnedSectionProps {
  copy: LocalizedContent['methodology'];
}

export function MethodologyPinnedSection({ copy }: MethodologyPinnedSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const leftPinRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      mm.add('(min-width: 1024px)', () => {
        const track = sectionRef.current?.querySelector('.methodology-track') as HTMLElement | null;
        if (!leftPinRef.current || !track) return;
        ScrollTrigger.create({
          trigger: track,
          start: 'top 112px',
          end: () => `+=${Math.max(0, track.offsetHeight - (leftPinRef.current?.offsetHeight || 360))}`,
          pin: leftPinRef.current,
          pinSpacing: false,
          invalidateOnRefresh: true,
        });
      });

      const cards = gsap.utils.toArray<HTMLElement>('.methodology-step-card');
      cards.forEach((card, index) => {
        gsap.from(card, {
          y: 28,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: card,
            start: 'top 85%',
            once: true,
          },
        });

        ScrollTrigger.create({
          trigger: card,
          start: 'top 55%',
          end: 'bottom 45%',
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="methodologie"
      ref={sectionRef}
      className="relative py-12 sm:py-16 bg-[#EDF3EF] dark:bg-[#16221C] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="methodology-track grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Pinned Narrative & Progress Indicator */}
          <div className="lg:col-span-5">
            <div ref={leftPinRef}>
              <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
                {copy.kicker}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
                {copy.headline}
              </h2>
              <p className="mt-4 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
                {copy.subtitle}
              </p>

              {/* Step Progress Navigator */}
              <div className="mt-8 pt-6 border-t border-[#0C1912]/10 dark:border-white/10 space-y-2.5">
                {copy.steps.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <div
                      key={item.step}
                      className={`flex items-center justify-between py-2 px-3 rounded-lg transition-colors duration-200 ${
                        isActive
                          ? 'bg-white dark:bg-[#1B3126] text-black dark:text-[#F3F7F4] border border-[#0C1912]/10 dark:border-white/10'
                          : 'text-black dark:text-[#869B90]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-mono text-sm tabular-nums ${
                            isActive
                              ? 'text-[#047857] dark:text-[#10B981] font-semibold'
                              : 'text-black dark:text-[#6E8177]'
                          }`}
                        >
                          {item.step}
                        </span>
                        <span className="text-base font-medium">{item.title}</span>
                      </div>
                      <span
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          isActive
                            ? 'w-8 bg-[#059669] dark:bg-[#10B981]'
                            : 'w-2 bg-[#0C1912]/15 dark:bg-white/10'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Scrolling 5-Step Sequence */}
          <div className="lg:col-span-7 space-y-6">
            {copy.steps.map((item, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <article
                  key={item.step}
                  className={`methodology-step-card p-6 sm:p-8 rounded-xl border transition-colors duration-300 ${
                    isCurrent
                      ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/50 dark:border-[#10B981]/50'
                      : 'bg-white dark:bg-[#121C17] border-[#0C1912]/10 dark:border-white/12'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="font-mono text-2xl sm:text-3xl font-bold text-[#047857] dark:text-[#10B981] tabular-nums">
                      {item.step}
                    </span>
                    <span className="text-sm text-black dark:text-[#A2B3AA]">
                      {copy.deliverablePrefix} · {item.deliverable}
                    </span>
                  </div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-black dark:text-[#F3F7F4]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>

        {/* 4 Engagements Bar */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-6">
            {copy.commitmentsKicker}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.commitments.map((c) => (
              <div
                key={c.index}
                className="p-6 rounded-xl bg-white dark:bg-[#121C17] border border-[#0C1912]/10 dark:border-white/12"
              >
                <span className="font-mono text-sm text-[#B45309] dark:text-[#F59E0B] tabular-nums">
                  {c.index}
                </span>
                <h3 className="mt-2 font-display text-lg sm:text-xl font-bold text-black dark:text-[#F3F7F4]">
                  {c.label}
                </h3>
                <p className="mt-1.5 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                  {c.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
