import { MouseEvent, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Film,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CORPORATE_VIDEO } from '../data/cahmacData';
import { LocalizedContent } from '../i18n/translations';
import { BrandNameText } from './BrandNameText';

gsap.registerPlugin(ScrollTrigger);

interface CorporateVideoSectionProps {
  copy: LocalizedContent['videoShowcase'];
  externalPlaySignal: number;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function CorporateVideoSection({
  copy,
  externalPlaySignal,
}: CorporateVideoSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const frameWrapperRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const lastHandledSignalRef = useRef(0);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(CORPORATE_VIDEO.durationSeconds);
  const [hasStarted, setHasStarted] = useState(false);

  // Scroll-triggered luxury GSAP reveal (never leaves below-video area blank on mobile)
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const mm = gsap.matchMedia();

    const ctx = gsap.context(() => {
      gsap.from('.video-header-reveal', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 94%',
          once: true,
          invalidateOnRefresh: true,
          fastScrollEnd: true,
        },
      });

      if (frameWrapperRef.current) {
        gsap.fromTo(
          frameWrapperRef.current,
          { y: 20, scale: 0.98, opacity: 0.4 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.7,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
            scrollTrigger: {
              trigger: frameWrapperRef.current,
              start: 'top 95%',
              once: true,
              invalidateOnRefresh: true,
              fastScrollEnd: true,
            },
          }
        );
      }

      mm.add('(max-width: 767px)', () => {
        gsap.from('.video-chapter-card', {
          y: 14,
          opacity: 0,
          duration: 0.45,
          stagger: 0.06,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: frameWrapperRef.current || '.video-chapters-grid',
            start: 'top 95%',
            once: true,
            invalidateOnRefresh: true,
            fastScrollEnd: true,
          },
        });
      });
    }, sectionRef);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  // Respond to external play request (e.g. clicking "Film CAHMAC" from Hero)
  useEffect(() => {
    if (externalPlaySignal <= 0 || externalPlaySignal === lastHandledSignalRef.current) {
      return;
    }
    lastHandledSignalRef.current = externalPlaySignal;

    const video = videoRef.current;
    if (!video) return;

    video.muted = false;
    setIsMuted(false);
    setHasStarted(true);
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        // Fallback if browser blocks unmuted programmatic playback
        video.muted = true;
        setIsMuted(true);
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      });
  }, [externalPlaySignal]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      setHasStarted(true);
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          video.muted = true;
          setIsMuted(true);
          video.play().then(() => setIsPlaying(true)).catch(() => {});
        });
    } else {
      video.pause();
      setIsPlaying(false);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setIsMuted(nextMuted);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const container = frameWrapperRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      container.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleSeek = (e: MouseEvent<HTMLDivElement>) => {
    const video = videoRef.current;
    const track = trackRef.current;
    if (!video || !track || !duration) return;

    const rect = track.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    const targetTime = ratio * duration;
    video.currentTime = targetTime;
    setCurrentTime(targetTime);
  };

  const handleJumpToChapter = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    setCurrentTime(seconds);
    setHasStarted(true);
    video
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => {
        video.muted = true;
        setIsMuted(true);
        video.play().then(() => setIsPlaying(true)).catch(() => {});
      });
  };

  const progressRatio = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  // Determine which chapter corresponds to the current playback position
  let activeChapterIndex = 0;
  for (let i = copy.chapters.length - 1; i >= 0; i--) {
    if (currentTime >= copy.chapters[i].timeSeconds) {
      activeChapterIndex = i;
      break;
    }
  }

  return (
    <section
      id="film-institutionnel"
      ref={sectionRef}
      aria-labelledby="video-showcase-heading"
      className="relative pt-8 pb-6 sm:py-14 bg-[#EBF2EE] dark:bg-[#0E1612] border-t border-[#0C1912]/10 dark:border-white/12 transition-colors duration-300"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-8">
        {/* Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6 mb-5 sm:mb-8">
          <div className="max-w-2xl">
            <p className="video-header-reveal inline-flex items-center gap-2 text-sm font-semibold text-[#047857] dark:text-[#10B981] tracking-wide mb-2">
              <Film className="w-4 h-4" aria-hidden="true" />
              <span>
                <BrandNameText text={copy.kicker} />
              </span>
            </p>
            <h2
              id="video-showcase-heading"
              className="video-header-reveal font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-black dark:text-[#F3F7F4] text-balance leading-[1.08]"
            >
              <BrandNameText text={copy.headline} />
            </h2>
          </div>

          <p className="video-header-reveal text-base sm:text-lg text-black dark:text-[#A2B3AA] max-w-md leading-relaxed">
            <BrandNameText text={copy.subtitle} />
          </p>
        </div>

        {/* Architectural Cinema Theater Frame */}
        <div
          ref={frameWrapperRef}
          className="group relative rounded-2xl overflow-hidden bg-[#090D0B] border border-[#0C1912]/15 dark:border-white/15 shadow-[0_24px_70px_rgba(6,17,11,0.22)] dark:shadow-[0_28px_80px_rgba(0,0,0,0.65)]"
        >
          <div className="relative aspect-video w-full bg-[#090D0B]">
            <video
              ref={videoRef}
              src={CORPORATE_VIDEO.src}
              poster={CORPORATE_VIDEO.poster}
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration;
                if (Number.isFinite(dur) && dur > 0) setDuration(dur);
              }}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
              onPlay={() => {
                setIsPlaying(true);
                setHasStarted(true);
              }}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="w-full h-full object-contain bg-[#090D0B] cursor-pointer"
            />

            {/* Measured contrast cover while paused or before playback starts */}
            {!isPlaying && (
              <div
                onClick={togglePlay}
                className={`absolute inset-0 flex flex-col items-center justify-center p-3 pb-14 sm:p-6 sm:pb-6 text-center cursor-pointer transition-opacity duration-300 ${
                  hasStarted
                    ? 'bg-[#090D0B]/45 backdrop-blur-[2px]'
                    : 'bg-gradient-to-t from-[#090D0B]/90 via-[#090D0B]/55 to-[#090D0B]/35'
                }`}
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePlay();
                  }}
                  aria-label={copy.playButtonLabel}
                  className="group/play relative w-12 h-12 sm:w-20 sm:h-20 rounded-full bg-[#10B981] hover:bg-[#34D399] text-[#06110B] flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.45)] transition-transform duration-300 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#10B981]/50"
                >
                  <Play className="w-5 h-5 sm:w-8 sm:h-8 ml-0.5 sm:ml-1 fill-current" aria-hidden="true" />
                </button>

                <div className="mt-2 sm:mt-5 max-w-xl">
                  <p className="font-mono text-[11px] sm:text-sm text-[#34D399] tracking-wide tabular-nums">
                    <span className="uppercase italic">CAHMAC</span> · {copy.badgeDuration}
                  </p>
                  <h3 className="mt-0.5 sm:mt-1.5 font-display text-base sm:text-2xl font-bold text-[#F3F7F4] leading-tight">
                    <BrandNameText text={copy.overlayTitle} />
                  </h3>
                  <p className="hidden sm:block mt-1 text-sm sm:text-base text-[#D6E1DB]">
                    {copy.overlaySubtitle}
                  </p>
                </div>
              </div>
            )}

            {/* Studio Control Dock */}
            <div
              className={`absolute inset-x-0 bottom-0 z-20 px-4 sm:px-6 pb-4 pt-10 bg-gradient-to-t from-[#06110B]/95 via-[#06110B]/70 to-transparent transition-opacity duration-300 ${
                isPlaying ? 'opacity-100 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100' : 'opacity-100'
              }`}
            >
              {/* Interactive Scrub Bar */}
              <div
                ref={trackRef}
                onClick={handleSeek}
                onKeyDown={(e) => {
                  const video = videoRef.current;
                  if (!video || !duration) return;
                  if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    const next = Math.min(duration, video.currentTime + 5);
                    video.currentTime = next;
                    setCurrentTime(next);
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    const prev = Math.max(0, video.currentTime - 5);
                    video.currentTime = prev;
                    setCurrentTime(prev);
                  }
                }}
                role="slider"
                aria-label="Timeline"
                aria-valuemin={0}
                aria-valuemax={Math.round(duration)}
                aria-valuenow={Math.round(currentTime)}
                tabIndex={0}
                className="group/bar relative h-2 w-full rounded-full bg-white/20 cursor-pointer mb-3 flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B981]"
              >
                <div
                  style={{ transform: `scaleX(${progressRatio})` }}
                  className="h-full w-full origin-left rounded-full bg-[#10B981] will-change-transform"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={togglePlay}
                    aria-label={isPlaying ? copy.pauseButtonLabel : copy.playButtonLabel}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-[#10B981] text-[#F3F7F4] hover:text-[#06110B] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4 ml-0.5 fill-current" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={toggleMute}
                    aria-label={isMuted ? copy.unmuteLabel : copy.muteLabel}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-[#F3F7F4] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>

                  <span className="font-mono text-xs sm:text-sm text-[#F3F7F4] tabular-nums">
                    {formatTime(currentTime)} <span className="text-[#869B90]">/</span>{' '}
                    {formatTime(duration)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="hidden md:inline text-xs font-medium text-[#D6E1DB]">
                    {copy.chapterPrefix} {copy.chapters[activeChapterIndex]?.index} ·{' '}
                    {copy.chapters[activeChapterIndex]?.title}
                  </span>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    aria-label={copy.fullscreenLabel}
                    className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-[#F3F7F4] flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Maximize2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Interactive Timeline Chapter Selectors (Mobile only) */}
        <div className="video-chapters-grid mt-3 grid md:hidden grid-cols-2 gap-2.5">
          {copy.chapters.map((chapter, idx) => {
            const isActive = idx === activeChapterIndex && (hasStarted || currentTime > 0);
            return (
              <button
                key={chapter.index}
                type="button"
                onClick={() => handleJumpToChapter(chapter.timeSeconds)}
                className={`video-chapter-card text-left p-3 sm:p-4 rounded-xl border transition-colors duration-200 cursor-pointer flex flex-col justify-between ${
                  isActive
                    ? 'bg-[#ECFDF5] dark:bg-[#1B3126] border-[#059669]/60 dark:border-[#10B981]/60'
                    : 'bg-white dark:bg-[#1A2821] border-[#0C1912]/10 dark:border-white/12 hover:border-[#059669]/45 dark:hover:border-[#10B981]/45'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-mono tabular-nums mb-1 sm:mb-1.5">
                    <span className="text-[#047857] dark:text-[#10B981] font-semibold">
                      {copy.chapterPrefix} {chapter.index}
                    </span>
                    <span className="text-black dark:text-[#A2B3AA]">{chapter.timeLabel}</span>
                  </div>
                  <p className="font-display text-sm sm:text-lg font-bold text-black dark:text-[#F3F7F4] leading-snug">
                    {chapter.title}
                  </p>
                </div>
                <p className="hidden sm:block mt-1.5 text-sm text-black dark:text-[#A2B3AA] leading-snug">
                  {chapter.detail}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
