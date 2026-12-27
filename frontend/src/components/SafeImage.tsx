import { BookOpen } from 'lucide-react';
import { useState } from 'react';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#EBE6DD] text-[#57534E] px-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 stroke-[1.5] text-[#0B3C78]/70 mb-2" aria-hidden="true" />
        <span className="text-xs leading-snug max-w-[180px] text-[#57534E]">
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
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
