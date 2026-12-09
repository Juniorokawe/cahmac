import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  loading?: 'lazy' | 'eager';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  loading = 'lazy',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EDF3EF] via-[#E4ECE7] to-[#D8E5DD] dark:from-[#1D2C24] dark:via-[#18241E] dark:to-[#121C17] border border-[#0C1912]/10 dark:border-white/12 p-6 text-center ${className}`}
      >
        <ShieldCheck
          className="w-8 h-8 text-[#047857]/70 dark:text-[#10B981]/70 mb-2"
          aria-hidden="true"
        />
        <span className="text-xs font-medium text-[#42544B] dark:text-[#A2B3AA] max-w-[20ch]">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      loading={loading}
      decoding="async"
    />
  );
}
