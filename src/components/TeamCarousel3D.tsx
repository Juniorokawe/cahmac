import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, MapPin, Pause, Play } from 'lucide-react';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { ResilientImage } from './ResilientImage';

gsap.registerPlugin(ScrollTrigger);

interface TeamCarousel3DProps {
  copy: LocalizedContent['visionMission']['team'];
}

const TEAM_CYCLE_DURATION_SEC = 4.2;
const CITIES = ['Libreville', 'Port-Gentil', 'Franceville', 'Moanda'] as const;

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export function TeamCarousel3D({ copy }: TeamCarousel3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTweenRef = useRef<gsap.core.Tween | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const [cityFilter, setCityFilter] = useState<'all' | (typeof CITIES)[number]>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [stageWidth, setStageWidth] = useState(1100);

  const filteredMembers = useMemo(() => {
    if (cityFilter === 'all') return copy.members;
    return copy.members.filter((m) => m.city === cityFilter);
  }, [copy.members, cityFilter]);

  // Reset active index cleanly when filter changes
  useEffect(() => {
    setActiveIndex(0);
  }, [cityFilter]);

  const total = filteredMembers.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const activeMember = filteredMembers[safeIndex] || copy.members[0];

  const handleNext = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Track responsive stage width so 3D spread scales proportionally across viewports
  useEffect(() => {
    const updateWidth = () => {
      if (stageRef.current) {
        setStageWidth(stageRef.current.offsetWidth);
      }
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Viewport visibility check via ScrollTrigger
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top 85%',
        end: 'bottom 15%',
        onEnter: () => setInView(true),
        onEnterBack: () => setInView(true),
        onLeave: () => setInView(false),
        onLeaveBack: () => setInView(false),
      });
    }, containerRef);

    return () => ctx.revert();
  }, []);

  // 3D Coverflow positioning with GSAP transforms
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = stageWidth < 640;
    const isTablet = stageWidth >= 640 && stageWidth < 1024;
    const stepX = isMobile ? 165 : isTablet ? 215 : 265;
    const outerX = isMobile ? 280 : isTablet ? 375 : 465;

    cardRefs.current = cardRefs.current.slice(0, total);

    cardRefs.current.forEach((el, idx) => {
      if (!el) return;

      const offset = getCircularOffset(idx, safeIndex, total);
      const absOffset = Math.abs(offset);

      let x = 0;
      let z = 120;
      let rotationY = 0;
      let scale = 1;
      let opacity = 1;
      let zIndex = 30;

      if (offset === 0) {
        x = 0;
        z = 120;
        rotationY = 0;
        scale = 1;
        opacity = 1;
        zIndex = 30;
      } else if (absOffset === 1) {
        x = offset * stepX;
        z = -80;
        rotationY = offset * -24;
        scale = 0.85;
        opacity = 0.85;
        zIndex = 20;
      } else if (absOffset === 2) {
        x = Math.sign(offset) * outerX;
        z = -240;
        rotationY = Math.sign(offset) * -38;
        scale = 0.7;
        opacity = isMobile ? 0 : 0.45;
        zIndex = 10;
      } else {
        x = Math.sign(offset) * (outerX + 140);
        z = -380;
        rotationY = Math.sign(offset) * -48;
        scale = 0.56;
        opacity = 0;
        zIndex = 1;
      }

      el.style.zIndex = String(zIndex);
      el.style.pointerEvents = absOffset <= 2 && opacity > 0 ? 'auto' : 'none';

      if (prefersReducedMotion) {
        gsap.set(el, { x, z, rotationY, scale, opacity });
      } else {
        gsap.to(el, {
          x,
          z,
          rotationY,
          scale,
          opacity,
          duration: 0.7,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    });
  }, [safeIndex, total, stageWidth]);

  // Synchronized GSAP auto-advance progress bar
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    progressTweenRef.current?.kill();

    if (prefersReducedMotion || !inView || isPaused || total <= 1 || !progressBarRef.current) {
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
        duration: TEAM_CYCLE_DURATION_SEC,
        ease: 'none',
        onComplete: handleNext,
      }
    );

    if (isHovered) {
      tween.pause();
    }

    progressTweenRef.current = tween;

    return () => {
      tween.kill();
    };
  }, [safeIndex, inView, isPaused, total, handleNext]);

  // Pause/resume smoothly on hover
  useEffect(() => {
    if (!progressTweenRef.current || isPaused) return;
    if (isHovered) {
      progressTweenRef.current.pause();
    } else {
      progressTweenRef.current.resume();
    }
  }, [isHovered, isPaused]);

  return (
    <div
      ref={containerRef}
      className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10"
    >
      {/* Header + City Filter */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-[#047857] dark:text-[#10B981] mb-2">
            {copy.kicker}
          </p>
          <h3 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-black dark:text-[#F3F7F4] text-balance">
            <BrandNameText text={copy.title} />
          </h3>
          <p className="mt-2 text-base text-black dark:text-[#A2B3AA]">
            {copy.subtitle}
          </p>
        </div>

        {/* City filter bar */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/12 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setCityFilter('all')}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              cityFilter === 'all'
                ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
                : 'text-black dark:text-[#A2B3AA] hover:text-[#047857] dark:hover:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5'
            }`}
          >
            {copy.allCitiesLabel} ({copy.members.length})
          </button>
          {CITIES.map((city) => {
            const count = copy.members.filter((m) => m.city === city).length;
            const isActive = cityFilter === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => setCityFilter(city)}
                className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-[#059669] dark:bg-[#10B981] text-white dark:text-[#06110B] font-semibold'
                    : 'text-black dark:text-[#A2B3AA] hover:text-[#047857] dark:hover:text-[#F3F7F4] hover:bg-[#0C1912]/5 dark:hover:bg-white/5'
                }`}
              >
                {city} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* 3D Perspective Coverflow Stage */}
      <div
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative"
      >
        <div
          ref={stageRef}
          style={{ perspective: '1400px' }}
          onTouchStart={(e) => {
            touchStartXRef.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null) return;
            const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(deltaX) > 40) {
              if (deltaX < 0) handleNext();
              else handlePrev();
            }
          }}
          className="relative h-[460px] sm:h-[500px] w-full overflow-hidden flex items-center justify-center select-none"
        >
          {/* Ambient radial glow behind active card */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] rounded-full bg-[#10B981]/10 dark:bg-[#10B981]/12 blur-3xl"
          />

          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full h-full flex items-center justify-center"
          >
            {filteredMembers.map((member, idx) => {
              const isCenter = idx === safeIndex;
              return (
                <div
                  key={member.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onClick={() => {
                    if (!isCenter) setActiveIndex(idx);
                  }}
                  role={isCenter ? undefined : 'button'}
                  tabIndex={isCenter ? undefined : 0}
                  onKeyDown={(e) => {
                    if (!isCenter && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      setActiveIndex(idx);
                    }
                  }}
                  aria-label={isCenter ? undefined : `${member.name} — ${member.city}`}
                  className={`absolute w-[250px] sm:w-[290px] rounded-2xl overflow-hidden border transition-shadow duration-300 will-change-transform ${
                    isCenter
                      ? 'bg-white dark:bg-[#1E2E26] border-[#059669]/60 dark:border-[#10B981]/60 shadow-[0_24px_60px_rgba(6,17,11,0.28)] dark:shadow-[0_24px_70px_rgba(0,0,0,0.5)]'
                      : 'bg-white/95 dark:bg-[#1A2821]/95 border-[#0C1912]/12 dark:border-white/14 cursor-pointer shadow-lg'
                  }`}
                >
                  {/* Portrait Photo */}
                  <div className="relative h-[290px] sm:h-[325px] w-full overflow-hidden bg-[#1D2C24]">
                    <ResilientImage
                      src={member.image}
                      alt={`${member.name} — ${member.role}`}
                      className="w-full h-full object-cover object-top"
                      fallbackLabel={member.name}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#121C17]/65 via-transparent to-transparent"
                    />

                    {/* City overlay bottom-left inside portrait */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121C17]/75 backdrop-blur-md border border-white/15 text-[11px] font-medium text-[#F3F7F4]">
                        <MapPin className="w-3 h-3 text-[#10B981] shrink-0" aria-hidden="true" />
                        <span>{member.city}</span>
                      </span>
                    </div>
                  </div>

                  {/* Name & Function */}
                  <div className="p-4 sm:p-5 min-h-[118px] flex flex-col justify-center">
                    <h4 className="font-display text-lg sm:text-xl font-bold text-black dark:text-[#F3F7F4] leading-snug line-clamp-2">
                      {member.name}
                    </h4>
                    <p className="mt-1.5 text-sm font-medium text-[#047857] dark:text-[#10B981] leading-snug line-clamp-2">
                      <BrandNameText text={member.role} />
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Carousel Controls & Synchronized Progress Strip */}
        <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#0C1912]/10 dark:border-white/10">
          {/* Active Member Summary Readout */}
          <div className="flex items-center gap-3 text-sm sm:text-base">
            <span className="font-mono text-[#047857] dark:text-[#10B981] tabular-nums">
              {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
            <span className="text-black dark:text-[#6E8177]">·</span>
            <span className="font-semibold text-black dark:text-[#F3F7F4] truncate max-w-[220px] sm:max-w-xs">
              {activeMember.name}
            </span>
            <span className="hidden md:inline text-black dark:text-[#A2B3AA]">
              ({activeMember.city})
            </span>
          </div>

          {/* Progress Line */}
          <div className="w-full sm:max-w-[240px] h-[3px] rounded-full bg-[#0C1912]/10 dark:bg-white/10 overflow-hidden">
            <div
              ref={progressBarRef}
              style={{ transform: 'scaleX(0)' }}
              className="h-full w-full origin-left bg-[#059669] dark:bg-[#10B981] will-change-transform"
            />
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center gap-2">
            {total > 1 && (
              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                aria-label={isPaused ? copy.playLabel : copy.pauseLabel}
                className="w-9 h-9 rounded-lg bg-white dark:bg-[#1A2821] border border-[#0C1912]/12 dark:border-white/12 hover:border-[#059669]/60 dark:hover:border-[#10B981]/60 text-[#0C1912] dark:text-[#F3F7F4] flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPaused ? (
                  <Play className="w-4 h-4 text-[#047857] dark:text-[#10B981]" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={handlePrev}
              disabled={total <= 1}
              aria-label={copy.prevLabel}
              className="w-9 h-9 rounded-lg bg-white dark:bg-[#1A2821] border border-[#0C1912]/12 dark:border-white/12 hover:border-[#059669]/60 dark:hover:border-[#10B981]/60 disabled:opacity-40 text-[#0C1912] dark:text-[#F3F7F4] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              disabled={total <= 1}
              aria-label={copy.nextLabel}
              className="w-9 h-9 rounded-lg bg-white dark:bg-[#1A2821] border border-[#0C1912]/12 dark:border-white/12 hover:border-[#059669]/60 dark:hover:border-[#10B981]/60 disabled:opacity-40 text-[#0C1912] dark:text-[#F3F7F4] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
