import { useEffect, useState } from 'react';
import { Building2 } from 'lucide-react';
import { isSafeHttpUrl } from '../services/tracking';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  priority?: boolean;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  priority = false,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const validSrc = src && isSafeHttpUrl(src) ? src : '';

  if (!validSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1C1C1E] to-[#101010] text-white/70 p-6 text-center tiger-stripe-pattern ${className}`}
      >
        <Building2 className="h-8 w-8 text-[#FF7900] mb-2" strokeWidth={1.5} />
        <span className="font-display text-xs font-semibold tracking-wide text-white/80 max-w-[200px] truncate">
          {fallbackLabel || alt || 'BARUK TIGERS'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={validSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
