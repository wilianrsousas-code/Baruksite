import { usePortal } from '../context/PortalContext';
import { isSafeHttpUrl } from '../services/tracking';

interface BrandLogoProps {
  variant?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'light', className = '' }: BrandLogoProps) {
  const { siteSettings } = usePortal();
  const customLogo = siteSettings.logoUrl?.trim();

  if (customLogo && isSafeHttpUrl(customLogo)) {
    return (
      <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
        <img
          src={customLogo}
          alt={siteSettings.brandName || 'BARUK TIGERS'}
          referrerPolicy="no-referrer"
          className="h-9 sm:h-10 w-auto object-contain"
        />
        <span
          className={`font-display text-lg sm:text-[21px] font-extrabold tracking-tight whitespace-nowrap ${
            variant === 'dark' ? 'text-white' : 'text-[#101010]'
          }`}
        >
          {siteSettings.brandName || 'BARUK TIGERS'}
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-3 whitespace-nowrap shrink-0 ${className}`}>
      {/* Custom geometric BARUK TIGERS architectural tiger-stripe ascending emblem */}
      <svg
        width="38"
        height="38"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="w-9 h-9 sm:w-10 sm:h-10 shrink-0"
      >
        <rect
          width="36"
          height="36"
          rx="6"
          fill={variant === 'dark' ? '#1C1C1E' : '#101010'}
        />
        <path d="M8 25L15.5 11H20.5L13 25H8Z" fill="#FF7900" />
        <path d="M16.5 25L22.5 13.5H27.5L21.5 25H16.5Z" fill="#FF5100" />
        <path d="M23.5 11H29V16.5L23.5 11Z" fill="#FFFFFF" />
      </svg>
      <span
        className={`font-display text-[20px] sm:text-[22px] font-extrabold tracking-[-0.02em] whitespace-nowrap ${
          variant === 'dark' ? 'text-white' : 'text-[#101010]'
        }`}
      >
        BARUK <span className="text-[#FF7900]">TIGERS</span>
      </span>
    </span>
  );
}
