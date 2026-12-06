import React from 'react';

interface BrandBIconProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  /** Kept for API compatibility; the mark no longer glows */
  withGlow?: boolean;
}

const SIZES = {
  sm: 'w-7 h-7 text-[16px]',
  md: 'w-9 h-9 text-[19px]',
  lg: 'w-11 h-11 text-[23px]',
  xl: 'w-14 h-14 text-[29px]',
};

/** Monograma: um "b" em sticker rosa choque, contorno cacau e sombra dura, levemente torto. */
export const BrandBIcon: React.FC<BrandBIconProps> = ({ size = 'md', className = '' }) => (
  <div
    aria-hidden="true"
    className={`flex items-center justify-center shrink-0 select-none rounded-full bg-[#ff2e88] text-[#2a1215] border-2 border-[#2a1215] shadow-[3px_3px_0_0_#2a1215] font-extrabold tracking-tight leading-none -rotate-6 ${SIZES[size]} ${className}`}
  >
    b
  </div>
);

interface BrandBLogoProps {
  subtitle?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandBLogo: React.FC<BrandBLogoProps> = ({ subtitle, className = '', size = 'md' }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <BrandBIcon size={size} />
    <div className="min-w-0 leading-tight">
      <div className="text-[19px] font-extrabold tracking-tight text-[#2a1215]">bruna os</div>
      {subtitle && <div className="zine-label text-stone-500 truncate">{subtitle}</div>}
    </div>
  </div>
);
