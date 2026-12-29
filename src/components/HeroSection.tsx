import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDownRight, ArrowRight, Play } from 'lucide-react';
import { HERO_GALLERY, getRealImageObjectClass } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface HeroSectionProps {
  ready: boolean;
  copy: LocalizedContent['hero'];
  motto: string;
  onExploreExpertise: () => void;
  onRequestQuote: () => void;
  onWatchVideo: () => void;
}

interface LineRenderState {
  resolved: string;
  frontier: string;
  remaining: string;
}

const INITIAL_TIFINAGH_LINES: readonly [string, string, string] = [
  'ⵜⴰⴷⴱⴻⵍⵜ ⵏ ⵓⵎⵉⵀⵉ,',
  'ⴰⵙⵉⵍⴻⵖ ⴰⵎⴰⵣⵍⴰⵢ,',
  'ⴰⴽⴽⴻⴷ ⵍⵇⴰⵏⵓⵏ ⵏ QHSE.',
];

const REORG_GLYPH_POOL =
  'ⵜⴰⴷⴱⴻⵍⵜⵏⵓⵎⵉⵀⵉⴰⵙⵉⵍⴻⵖⴰⵎⴰⵣⵍⴰⵢⴰⴽⴽⴻⴷⵍⵇⴰⵏⵓⵏABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyzéèêàî';

function toStaticLineState(text: string): LineRenderState {
  return { resolved: text, frontier: '', remaining: '' };
}

function buildReorganizedLine(
  source: string,
  target: string,
  progress: number,
  tickSeed: number
): LineRenderState {
  if (progress <= 0) {
    return { resolved: '', frontier: '', remaining: source };
  }
  if (progress >= 1) {
    return { resolved: target, frontier: '', remaining: '' };
  }

  const resolvedCount = Math.floor(progress * target.length);
  const resolved = target.slice(0, resolvedCount);

  const frontierLength = Math.min(3, target.length - resolvedCount);
  let frontier = '';
  for (let i = 0; i < frontierLength; i++) {
    const targetChar = target[resolvedCount + i];
    if (targetChar === ' ' || targetChar === ',' || targetChar === '.') {
      frontier += targetChar;
    } else {
      const idx = Math.floor(
        (Math.abs(Math.sin((tickSeed + 1) * (i + 3) * 12.9898)) * 43758.5453) %
          REORG_GLYPH_POOL.length
      );
      frontier += REORG_GLYPH_POOL[idx];
    }
  }

  const targetTotalLength = Math.round(
    source.length + (target.length - source.length) * progress
  );
  const remainingCount = Math.max(0, targetTotalLength - resolved.length - frontier.length);
  const remainingStart = Math.min(source.length, resolved.length + frontier.length);
  let remaining = source.slice(remainingStart, remainingStart + remainingCount);

  if (remaining.length < remainingCount) {
    const extraNeeded = remainingCount - remaining.length;
    remaining += source.slice(0, extraNeeded);
  }

  return { resolved, frontier, remaining };
}

export function HeroSection({
  ready,
  copy,
  motto,
  onExploreExpertise,
  onRequestQuote,
  onWatchVideo,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const bgImageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hasPlayedIntroRef = useRef(false);
  const prevTargetRef = useRef<[string, string, string]>([
    copy.headlineLine1,
    copy.headlineLine2,
    copy.headlineLine3,
  ]);
  const [heroSlide, setHeroSlide] = useState(0);

  useEffect(() => {
    if (!ready) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setHeroSlide((prev) => (prev + 1) % HERO_GALLERY.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [ready]);

  const [displayLines, setDisplayLines] = useState<[LineRenderState, LineRenderState, LineRenderState]>(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      return [
        toStaticLineState(copy.headlineLine1),
        toStaticLineState(copy.headlineLine2),
        toStaticLineState(copy.headlineLine3),
      ];
    }
    return [
      { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[0] },
      { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[1] },
      { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[2] },
    ];
  });

  // Entrance + scroll parallax animations (runs once preloader finishes)
  useEffect(() => {
    if (!ready) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      hasPlayedIntroRef.current = true;
      setDisplayLines([
        toStaticLineState(copy.headlineLine1),
        toStaticLineState(copy.headlineLine2),
        toStaticLineState(copy.headlineLine3),
      ]);
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal-line', {
        yPercent: 110,
        opacity: 0,
        duration: 0.85,
        stagger: 0.1,
        ease: 'power4.out',
      });

      gsap.from('.hero-fade-item', {
        y: 22,
        opacity: 0,
        duration: 0.7,
        stagger: 0.08,
        delay: 0.25,
        ease: 'power3.out',
      });

      if (bgImageRef.current && sectionRef.current) {
        gsap.to(bgImageRef.current, {
          yPercent: 14,
          scale: 1.08,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      if (contentRef.current && sectionRef.current) {
        gsap.to(contentRef.current, {
          y: -32,
          opacity: 0.4,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'center top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  // Letter-by-letter reorganization from Tifinagh to target headline
  useEffect(() => {
    if (!ready) return;

    const targets: [string, string, string] = [
      copy.headlineLine1,
      copy.headlineLine2,
      copy.headlineLine3,
    ];

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      hasPlayedIntroRef.current = true;
      prevTargetRef.current = targets;
      setDisplayLines([
        toStaticLineState(targets[0]),
        toStaticLineState(targets[1]),
        toStaticLineState(targets[2]),
      ]);
      return;
    }

    const isInitialIntro = !hasPlayedIntroRef.current;
    const sources: readonly [string, string, string] = isInitialIntro
      ? INITIAL_TIFINAGH_LINES
      : prevTargetRef.current;

    if (
      !isInitialIntro &&
      sources[0] === targets[0] &&
      sources[1] === targets[1] &&
      sources[2] === targets[2]
    ) {
      return;
    }

    const progresses = { p0: 0, p1: 0, p2: 0 };
    let lastTick = 0;

    if (isInitialIntro) {
      setDisplayLines([
        { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[0] },
        { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[1] },
        { resolved: '', frontier: '', remaining: INITIAL_TIFINAGH_LINES[2] },
      ]);
    }

    const updateFrame = () => {
      const now = performance.now();
      // Pace glyph shuffling (~24fps) for crisp, readable letter-by-letter transitions
      const tickSeed = Math.floor(now / 42);
      if (
        tickSeed === lastTick &&
        progresses.p0 < 1 &&
        progresses.p1 < 1 &&
        progresses.p2 < 1
      ) {
        return;
      }
      lastTick = tickSeed;

      setDisplayLines([
        buildReorganizedLine(sources[0], targets[0], progresses.p0, tickSeed),
        buildReorganizedLine(sources[1], targets[1], progresses.p1, tickSeed + 17),
        buildReorganizedLine(sources[2], targets[2], progresses.p2, tickSeed + 31),
      ]);
    };

    const tl = gsap.timeline({
      delay: isInitialIntro ? 0.72 : 0.05,
      onComplete: () => {
        hasPlayedIntroRef.current = true;
        prevTargetRef.current = targets;
        setDisplayLines([
          toStaticLineState(targets[0]),
          toStaticLineState(targets[1]),
          toStaticLineState(targets[2]),
        ]);
      },
    });

    tl.to(progresses, {
      p0: 1,
      duration: isInitialIntro ? 1.05 : 0.65,
      ease: 'power1.inOut',
      onUpdate: updateFrame,
    })
      .to(
        progresses,
        {
          p1: 1,
          duration: isInitialIntro ? 1.15 : 0.65,
          ease: 'power1.inOut',
          onUpdate: updateFrame,
        },
        '-=0.55'
      )
      .to(
        progresses,
        {
          p2: 1,
          duration: isInitialIntro ? 1.05 : 0.65,
          ease: 'power1.inOut',
          onUpdate: updateFrame,
        },
        '-=0.55'
      );

    return () => {
      tl.kill();
    };
  }, [ready, copy.headlineLine1, copy.headlineLine2, copy.headlineLine3]);

  return (
    <section
      id="accueil"
      ref={sectionRef}
      className="relative min-h-[76vh] lg:min-h-[82vh] flex flex-col justify-center pt-20 sm:pt-24 pb-8 sm:pb-10 overflow-hidden bg-[#EBF2EE] dark:bg-[#121C17] transition-colors duration-300"
    >
      {/* Background Parallax Real Photography Gallery */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div ref={bgImageRef} className="relative w-full h-full will-change-transform">
          {HERO_GALLERY.map((slide, idx) => {
            const isVisible = idx === heroSlide;
            return (
              <div
                key={slide.src}
                aria-hidden={!isVisible}
                className={`absolute inset-0 transition-all duration-[1400ms] ease-out ${
                  isVisible ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-105 z-0'
                }`}
              >
                <ResilientImage
                  src={slide.src}
                  alt={idx === 0 ? copy.heroImageAlt : slide.label}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className={`w-full h-full ${getRealImageObjectClass(slide.src)} opacity-85 dark:opacity-65`}
                  fallbackLabel="CAHMAC · Industrial Engineering & QHSE"
                />
              </div>
            );
          })}
        </div>
        {/* Measured readability scrim: preserves full industrial background visibility on right/center while keeping crisp text contrast on left */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-r from-[#F7FAF8]/93 via-[#F7FAF8]/72 to-[#F7FAF8]/12 dark:from-[#121C17]/93 dark:via-[#121C17]/76 dark:to-[#121C17]/32"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] bg-gradient-to-t from-[#F7FAF8]/96 via-transparent to-[#F7FAF8]/50 dark:from-[#121C17] dark:via-transparent dark:to-[#121C17]/55"
        />
      </div>

      {/* Main Hero Frame */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-4 lg:pb-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end"
      >
        <div className="lg:col-span-8">
          <p className="hero-fade-item text-sm sm:text-base font-semibold text-[#047857] dark:text-[#10B981] tracking-wide mb-4">
            <BrandNameText text={copy.kicker} />
          </p>

          <h1
            aria-label={`${copy.headlineLine1} ${copy.headlineLine2} ${copy.headlineLine3}`}
            className="font-display font-bold tracking-tight text-black dark:text-[#F3F7F4] leading-[1.04] text-balance text-[clamp(2.35rem,4.5vw,4.15rem)]"
          >
            <span aria-hidden="true" className="hero-line-mask block">
              <span className="hero-reveal-line block">
                <span>{displayLines[0].resolved}</span>
                {displayLines[0].frontier && (
                  <span className="text-[#059669] dark:text-[#34D399]">
                    {displayLines[0].frontier}
                  </span>
                )}
                {displayLines[0].remaining && (
                  <span className="opacity-90">{displayLines[0].remaining}</span>
                )}
              </span>
            </span>
            <span aria-hidden="true" className="hero-line-mask block">
              <span className="hero-reveal-line block">
                <span>{displayLines[1].resolved}</span>
                {displayLines[1].frontier && (
                  <span className="text-[#059669] dark:text-[#34D399]">
                    {displayLines[1].frontier}
                  </span>
                )}
                {displayLines[1].remaining && (
                  <span className="opacity-90">{displayLines[1].remaining}</span>
                )}
              </span>
            </span>
            <span aria-hidden="true" className="hero-line-mask block">
              <span className="hero-reveal-line block text-[#059669] dark:text-[#10B981]">
                <span>{displayLines[2].resolved}</span>
                {displayLines[2].frontier && (
                  <span className="text-[#0C1912] dark:text-[#A7F3D0]">
                    {displayLines[2].frontier}
                  </span>
                )}
                {displayLines[2].remaining && (
                  <span className="opacity-90">{displayLines[2].remaining}</span>
                )}
              </span>
            </span>
          </h1>

          <p className="hero-fade-item mt-6 italic text-base sm:text-xl text-black dark:text-[#C7D3CC] max-w-2xl leading-relaxed font-medium dark:font-normal">
            <BrandNameText text={copy.description} />
          </p>

          <div className="hero-fade-item mt-8 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onRequestQuote}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-lg bg-[#047857] hover:bg-[#065F46] dark:bg-[#10B981] dark:hover:bg-[#34D399] text-white dark:text-[#06110B] font-semibold text-base transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] dark:focus-visible:ring-[#10B981]"
            >
              <span>{copy.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onWatchVideo}
              className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-lg border border-[#059669]/35 dark:border-[#10B981]/40 bg-white/95 dark:bg-[#1A2821]/88 hover:border-[#059669] dark:hover:border-[#10B981] text-black dark:text-[#F3F7F4] font-semibold text-base transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#059669]"
            >
              <Play
                className="w-4 h-4 text-[#059669] dark:text-[#10B981] fill-current"
                aria-hidden="true"
              />
              <span>{copy.watchVideoCta}</span>
            </button>

            <button
              type="button"
              onClick={onExploreExpertise}
              className="inline-flex items-center gap-2 px-4 py-3.5 rounded-lg border border-[#0C1912]/18 dark:border-white/18 bg-white/85 dark:bg-[#1A2821]/72 hover:bg-white dark:hover:bg-[#203028] text-black dark:text-[#F3F7F4] font-medium text-base transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C1912]/30 dark:focus-visible:ring-white/40"
            >
              <span>{copy.ctaSecondary}</span>
              <ArrowDownRight
                className="w-4 h-4 text-[#047857] dark:text-[#10B981]"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Right Editorial Pillar Index */}
        <div className="lg:col-span-4 hero-fade-item">
          <div className="rounded-xl bg-white/92 dark:bg-[#1A2821]/88 backdrop-blur-md border border-[#0C1912]/12 dark:border-white/14 p-6 shadow-md dark:shadow-none">
            <div className="flex items-center justify-between border-b border-[#0C1912]/10 dark:border-white/10 pb-4 mb-4">
              <span className="text-sm font-medium text-black dark:text-[#A2B3AA]">
                {copy.pillarsHeading}
              </span>
              <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                {copy.pillarsBadge}
              </span>
            </div>
            <ul className="space-y-3">
              {copy.keyPillars.map((pillar, idx) => (
                <li
                  key={pillar}
                  className="flex items-baseline justify-between gap-4 text-base text-black dark:text-[#F3F7F4]"
                >
                  <span className="font-medium">{pillar}</span>
                  <span className="font-mono text-sm text-black/70 dark:text-[#A2B3AA] tabular-nums">
                    0{idx + 1}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 pt-4 border-t border-[#0C1912]/10 dark:border-white/10 text-sm text-black dark:text-[#A2B3AA] italic">
              « {motto} »
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
