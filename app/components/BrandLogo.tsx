import React from 'react';

interface BrandLogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export function BrandLogo({ className = '', iconOnly = false, size = 'md' }: BrandLogoProps) {
  if (iconOnly) {
    const iconSizes = {
      sm: 'w-6 h-6',
      md: 'w-8 h-8',
      lg: 'w-10 h-10',
    };

    return (
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 512 512" 
        fill="none" 
        className={`${iconSizes[size]} ${className}`}
      >
        <rect width="512" height="512" rx="120" fill="#FDFBF7"/>
        <rect x="16" y="16" width="480" height="480" rx="104" stroke="#0F172A" strokeOpacity="0.08" strokeWidth="4"/>
        <path d="M120 160H160L190 320H370L400 200H180" stroke="#1E1B4B" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="210" cy="380" r="28" fill="#1E1B4B"/>
        <circle cx="350" cy="380" r="28" fill="#1E1B4B"/>
        <path d="M260 140L340 70L305 155H365L270 250L290 175H245" fill="#059669"/>
      </svg>
    );
  }

  const heights = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-10',
  };

  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 280 60" 
      fill="none" 
      className={`${heights[size]} w-auto ${className}`}
    >
      <g transform="translate(6, 8)">
        <path d="M4 8H12L18 36H42L48 16H16" stroke="#1E1B4B" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"/>
        <circle cx="21" cy="43" r="3.5" fill="#059669"/>
        <circle cx="39" cy="43" r="3.5" fill="#059669"/>
        <path d="M26 12L36 2L32 14H40L28 26L30 16H24" fill="#059669"/>
      </g>

      <text x="68" y="37" fontFamily="'Plus Jakarta Sans', sans-serif" fontSize="22" fontWeight="900" letterSpacing="-0.5" fill="#0F172A">
        INSTANT<tspan fill="#1E1B4B" fontWeight="400">STORE</tspan>
      </text>
      <circle cx="242" cy="31" r="3" fill="#059669"/>
    </svg>
  );
}

export default BrandLogo;
