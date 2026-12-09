import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { BRAND_INFO } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';

interface PreloaderProps {
  copy: LocalizedContent['preloader'];
  legalName: string;
  onComplete: () => void;
}

export function Preloader({ copy, legalName, onComplete }: PreloaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [percent, setPercent] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setDismissed(true);
      onComplete();
      return;
    }

    const counter = { value: 0 };
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          setDismissed(true);
          onComplete();
        },
      });

      tl.fromTo(
        logoRef.current,
        { scale: 0.88, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.45, ease: 'power3.out' }
      )
        .fromTo(
          titleRef.current,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
          '-=0.25'
        )
        .to(
          counter,
          {
            value: 100,
            duration: 0.9,
            ease: 'power2.inOut',
            onUpdate: () => setPercent(Math.round(counter.value)),
          },
          '-=0.2'
        )
        .to(
          barRef.current,
          {
            scaleX: 1,
            duration: 0.9,
            ease: 'power2.inOut',
          },
          '<'
        )
        .to([logoRef.current, titleRef.current], {
          y: -16,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
        })
        .to(
          containerRef.current,
          {
            clipPath: 'inset(0 0 100% 0)',
            duration: 0.65,
            ease: 'power4.inOut',
          },
          '-=0.1'
        );
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (dismissed) return null;

  return (
    <div
      ref={containerRef}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#F7FAF8] dark:bg-[#0F1713] px-6 select-none"
      aria-label={copy.ariaLabel}
    >
      <div className="flex flex-col items-center max-w-md w-full text-center">
        <div
          ref={logoRef}
          className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-white dark:bg-[#203028] border border-[#0C1912]/12 dark:border-white/15 shadow-2xl mb-6"
        >
          <img
            src={BRAND_INFO.logoUrl}
            alt="Logo CAHMAC"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain rounded-full"
          />
        </div>

        <div ref={titleRef} className="w-full">
          <p className="font-display text-xl sm:text-2xl font-semibold tracking-tight uppercase italic text-black dark:text-[#F3F7F4]">
            {legalName}
          </p>
          <p className="mt-1.5 text-sm sm:text-base text-black dark:text-[#A2B3AA]">
            {copy.subtitle}
          </p>

          <div className="mt-8 w-full h-px bg-[#0C1912]/12 dark:bg-white/10 overflow-hidden">
            <div
              ref={barRef}
              style={{ transform: 'scaleX(0)' }}
              className="h-full w-full origin-left bg-[#059669] dark:bg-[#10B981]"
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-sm text-black dark:text-[#6E8177] font-mono tabular-nums">
            <span>{copy.status}</span>
            <span>{String(percent).padStart(3, '0')}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
