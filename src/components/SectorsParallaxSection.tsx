import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Pause, Play } from 'lucide-react';
import { getRealImageObjectClass } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface SectorsParallaxSectionProps {
  copy: LocalizedContent['sectors'];
  onSelectSectorForQuote: (sectorName: string) => void;
}

const CYCLE_DURATION_SEC = 4.5;

export function SectorsParallaxSection({
  copy,
  onSelectSectorForQuote,
}: SectorsParallaxSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const spotlightImageRef = useRef<HTMLDivElement>(null);
  const spotlightTextRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const activeSector = copy.items[activeIndex] || copy.items[0];

  const advanceNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % copy.items.length);
  }, [copy.items.length]);

  // Initial staggered scroll entrance & viewport visibility tracking
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const ctx = gsap.context(() => {
      if (!prefersReducedMotion) {
        gsap.from('.sector-card', {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.sectors-grid',
            start: 'top 82%',
            once: true,
          },
        });
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 85%',
        end: 'bottom 15%',
        onEnter: () => setInView(true),
        onEnterBack: () => setInView(true),
        onLeave: () => setInView(false),
        onLeaveBack: () => setInView(false),
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // GSAP cross-transition whenever active sector changes
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (spotlightImageRef.current) {
        gsap.fromTo(
          spotlightImageRef.current,
          { scale: 1.06, opacity: 0.55 },
          { scale: 1, opacity: 1, duration: 0.7, ease: 'power2.out' }
        );
      }

      if (spotlightTextRef.current) {
        gsap.fromTo(
          spotlightTextRef.current.children,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power3.out' }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeIndex]);

  // GSAP-driven sequential auto-advance progress bar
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
        duration: CYCLE_DURATION_SEC,
        ease: 'none',
        onComplete: advanceNext,
      }
    );

    if (isHovered) {
      tween.pause();
    }

    progressTweenRef.current = tween;

    return () => {
      tween.kill();
    };
  }, [activeIndex, inView, isPaused, advanceNext]);

  // Pause/resume active GSAP tween smoothly on hover without resetting progress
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
      id="secteurs"
      ref={sectionRef}
      className="relative py-12 sm:py-16 bg-[#F7FAF8] dark:bg-[#121C17] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#047857] dark:text-[#10B981] mb-2">
              {copy.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance">
              {copy.headline}
            </h2>
          </div>
          <p className="text-base sm:text-lg text-black dark:text-[#A2B3AA] max-w-md">
            <BrandNameText text={copy.subtitle} />
          </p>
        </div>

        {/* Sequential Auto-Advancing Sector Spotlight + Interactive List */}
        <div
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          <div className="lg:col-span-7 relative rounded-xl overflow-hidden border border-[#0C1912]/10 dark:border-white/12 min-h-[360px] sm:min-h-[440px] bg-[#1D2C24]">
            <div ref={spotlightImageRef} className="absolute inset-0 will-change-transform">
              <ResilientImage
                src={activeSector.image}
                alt={activeSector.name}
                className={`w-full h-full ${getRealImageObjectClass(activeSector.image)}`}
              />
            </div>

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#121C17] via-[#121C17]/40 to-transparent"
            />

            {/* Top-right Sequence Counter + Play/Pause Control */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-md bg-[#121C17]/75 backdrop-blur-md border border-white/15 font-mono text-sm text-[#F3F7F4] tabular-nums">
                {activeSector.index} / 0{copy.items.length}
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

            <div ref={spotlightTextRef} className="absolute bottom-0 inset-x-0 p-6 sm:p-8 z-10">
              <p className="font-mono text-sm text-[#10B981] tabular-nums">
                {copy.sectorTag} {activeSector.index} · {activeSector.focus}
              </p>
              <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#F3F7F4]">
                {activeSector.name}
              </h3>
              <p className="mt-2 text-base sm:text-lg text-[#D6E1DB] max-w-xl">
                {activeSector.description}
              </p>
              <button
                type="button"
                onClick={() => onSelectSectorForQuote(activeSector.name)}
                className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#10B981] hover:bg-[#34D399] text-[#06110B] text-sm sm:text-base font-semibold transition-colors cursor-pointer"
              >
                <span>
                  {copy.requestAction} ({activeSector.name})
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* GSAP Sequence Progress Line */}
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

          <div className="lg:col-span-5 sectors-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {copy.items.map((sector, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`sector-card relative overflow-hidden text-left p-4 rounded-xl border transition-colors duration-200 cursor-pointer flex items-center justify-between gap-4 ${
                    isActive
                      ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/60 dark:border-[#10B981]/60'
                      : 'bg-white dark:bg-[#1A2821] border-[#0C1912]/10 dark:border-white/12 hover:border-[#0C1912]/25 dark:hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                        {sector.index}
                      </span>
                      <span className="font-display font-semibold text-base sm:text-lg text-black dark:text-[#F3F7F4]">
                        {sector.name}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-black dark:text-[#A2B3AA]">{sector.focus}</p>
                  </div>
                  <ArrowRight
                    className={`w-4 h-4 shrink-0 transition-transform ${
                      isActive
                        ? 'text-[#047857] dark:text-[#10B981] translate-x-0.5'
                        : 'text-black dark:text-[#6E8177]'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
