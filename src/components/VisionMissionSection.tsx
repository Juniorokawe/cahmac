import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Check } from 'lucide-react';
import { getRealImageObjectClass } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';
import { ResilientImage } from './ResilientImage';
import { TeamCarousel3D } from './TeamCarousel3D';

gsap.registerPlugin(ScrollTrigger);

interface VisionMissionSectionProps {
  copy: LocalizedContent['visionMission'];
  legalName: string;
}

export function VisionMissionSection({ copy, legalName }: VisionMissionSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [photoHovered, setPhotoHovered] = useState(false);

  const photos = copy.fieldGallery;
  const safePhotoIndex = activePhotoIndex % Math.max(1, photos.length);
  const currentPhoto = photos[safePhotoIndex];

  useEffect(() => {
    if (photoHovered || photos.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActivePhotoIndex((prev) => (prev + 1) % photos.length);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [photoHovered, photos.length]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from('.vm-reveal', {
        y: 22,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 95%',
          once: true,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
        },
      });

      gsap.from('.vm-value-card', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: '.vm-values-grid',
          start: 'top 95%',
          once: true,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="a-propos"
      ref={sectionRef}
      className="relative pt-7 pb-12 sm:py-16 bg-[#F7FAF8] dark:bg-[#121C17] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Top Asymmetric Narrative: Who we are + Real CAHMAC Field Photos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="vm-reveal text-sm font-semibold text-[#047857] dark:text-[#10B981] tracking-wide mb-3">
                {copy.kicker}
              </p>
              <h2 className="vm-reveal font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance leading-[1.1]">
                {copy.headline}
              </h2>
              <p className="vm-reveal mt-5 text-base sm:text-lg text-black dark:text-[#A2B3AA] leading-relaxed max-w-2xl">
                {copy.introPrefix ? `${copy.introPrefix} ` : ''}
                <strong className="uppercase italic text-black dark:text-[#F3F7F4] font-semibold">
                  {legalName} (CAHMAC)
                </strong>{' '}
                {copy.introSuffix}
              </p>
            </div>

            <div className="vm-reveal mt-8 pt-8 border-t border-[#0C1912]/10 dark:border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {copy.impactGoals.map((goal) => (
                <div key={goal} className="flex items-start gap-3">
                  <Check
                    className="w-4 h-4 text-[#047857] dark:text-[#10B981] shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span className="text-base text-black dark:text-[#D6E1DB] leading-snug">
                    {goal}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 vm-reveal">
            <div
              onMouseEnter={() => setPhotoHovered(true)}
              onMouseLeave={() => setPhotoHovered(false)}
              className="relative h-full min-h-[380px] rounded-xl overflow-hidden border border-[#0C1912]/12 dark:border-white/12 bg-[#1D2C24]"
            >
              {photos.map((item, idx) => {
                const isVisible = idx === safePhotoIndex;
                return (
                  <div
                    key={item.src}
                    aria-hidden={!isVisible}
                    className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                      isVisible ? 'opacity-100 scale-100 z-[1]' : 'opacity-0 scale-105 z-0'
                    }`}
                  >
                    <ResilientImage
                      src={item.src}
                      alt={`${copy.photoAlt} — ${item.caption}`}
                      className={`w-full h-full ${getRealImageObjectClass(item.src)}`}
                    />
                  </div>
                );
              })}

              <div
                aria-hidden="true"
                className="absolute inset-0 z-[2] bg-gradient-to-t from-[#0D1612] via-[#0D1612]/35 to-transparent pointer-events-none"
              />

              {/* Counter + Slide selector dots for real field photos */}
              <div className="absolute top-4 right-4 z-[3] flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-[#121C17]/75 backdrop-blur-sm border border-white/15">
                <span className="font-mono text-[11px] text-[#F3F7F4] tabular-nums">
                  {String(safePhotoIndex + 1).padStart(2, '0')} /{' '}
                  {String(photos.length).padStart(2, '0')}
                </span>
                <div className="flex items-center gap-1.5">
                  {photos.map((item, idx) => {
                    const isCurrent = idx === safePhotoIndex;
                    return (
                      <button
                        key={item.src}
                        type="button"
                        onClick={() => setActivePhotoIndex(idx)}
                        aria-label={item.caption}
                        aria-pressed={isCurrent}
                        className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isCurrent ? 'w-5 bg-[#10B981]' : 'w-1.5 bg-white/55 hover:bg-white/85'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="absolute bottom-0 inset-x-0 p-6 z-[3]">
                <p className="font-mono text-xs sm:text-sm text-[#10B981] tabular-nums">
                  {currentPhoto ? currentPhoto.kicker : copy.photoCaptionKicker}
                </p>
                <p className="mt-1 text-base sm:text-lg font-semibold text-[#F3F7F4] leading-snug">
                  <BrandNameText
                    text={currentPhoto ? currentPhoto.caption : copy.photoCaptionText}
                  />
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Vision & Mission Two-Column Contrast */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5 vm-reveal">
            <p className="text-sm font-semibold text-[#047857] dark:text-[#10B981] mb-2">
              {copy.visionKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4] text-balance">
              {copy.visionTitle}
            </h3>
            <div className="mt-6 space-y-5">
              {copy.visionPillars.map((pillar) => (
                <div
                  key={pillar.index}
                  className="pb-4 border-b border-[#0C1912]/10 dark:border-white/8 last:border-b-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                      {pillar.index}
                    </span>
                    <span className="text-base sm:text-lg font-semibold text-black dark:text-[#F3F7F4]">
                      {pillar.title}
                    </span>
                  </div>
                  <p className="mt-1.5 pl-7 text-base text-black dark:text-[#A2B3AA]">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 vm-reveal">
            <p className="text-sm font-semibold text-[#B45309] dark:text-[#F59E0B] mb-2">
              {copy.missionKicker}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4] text-balance">
              {copy.missionTitle}
            </h3>
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {copy.missionAxes.map((axis) => (
                <div
                  key={axis.index}
                  className="p-6 rounded-xl bg-white dark:bg-[#1A2821] border border-[#0C1912]/10 dark:border-white/12 hover:border-[#059669]/50 dark:hover:border-[#10B981]/45 transition-colors duration-200"
                >
                  <span className="font-mono text-sm text-[#047857] dark:text-[#10B981] tabular-nums">
                    {axis.index}
                  </span>
                  <h4 className="mt-2 font-display text-lg sm:text-xl font-semibold text-black dark:text-[#F3F7F4]">
                    {axis.title}
                  </h4>
                  <p className="mt-2 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                    {axis.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 4 Core Values & Differentiators */}
        <div className="mt-12 pt-10 border-t border-[#0C1912]/10 dark:border-white/10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-sm font-semibold text-[#047857] dark:text-[#10B981] mb-2">
                {copy.valuesKicker}
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-black dark:text-[#F3F7F4]">
                {copy.valuesTitle}
              </h3>
            </div>
            <p className="text-base text-black dark:text-[#A2B3AA] max-w-md">
              {copy.valuesSubtitle}
            </p>
          </div>

          <div className="vm-values-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.coreValues.map((val) => (
              <article
                key={val.index}
                className="vm-value-card p-6 rounded-xl bg-white dark:bg-[#1D2C24] border border-[#0C1912]/10 dark:border-white/12 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-sm font-mono text-black dark:text-[#6E8177] tabular-nums mb-4">
                    <span>{copy.valueTag}</span>
                    <span className="text-[#047857] dark:text-[#10B981]">{val.index}</span>
                  </div>
                  <h4 className="font-display text-xl font-bold text-black dark:text-[#F3F7F4]">
                    {val.title}
                  </h4>
                  <p className="mt-3 text-base text-black dark:text-[#A2B3AA] leading-relaxed">
                    <BrandNameText text={val.description} />
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 pt-6 border-t border-[#0C1912]/10 dark:border-white/8">
            {copy.whyCahmac.map((item) => (
              <div key={item.title} className="py-2">
                <p className="text-base font-semibold text-black dark:text-[#F3F7F4]">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-black dark:text-[#A2B3AA] leading-relaxed">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Team Subsection with 3D GSAP Carousel */}
        <TeamCarousel3D copy={copy.team} />
      </div>
    </section>
  );
}
