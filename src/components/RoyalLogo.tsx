import React from 'react';

interface RoyalLogoProps {
  className?: string;
  iconOnly?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

const sizeMap = {
  sm: 'w-11 h-11',
  md: 'w-13 h-13',
  lg: 'w-14 h-14',
  xl: 'w-24 h-24',
};

export function RoyalLogo({ className = "", iconOnly = false, size = 'md' }: RoyalLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src="/logo-sm.png"
        alt={iconOnly ? 'Royal Brand Woodworking' : ''}
        className={`${sizeMap[size]} object-contain`}
      />
      {!iconOnly && (
        <div className="flex flex-col">
          <span className="font-serif text-[1.4rem] md:text-[1.6rem] leading-none text-white">
            Royal Brand
          </span>
          <span className="font-sans text-sm leading-none mt-1.5 text-royal-gold">
            Woodworking
          </span>
        </div>
      )}
    </div>
  );
}
