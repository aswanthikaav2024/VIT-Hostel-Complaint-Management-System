import React from 'react';

interface VitLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'dark' | 'light' | 'white';
  showSubtitle?: boolean;
  className?: string;
}

export const VitLogo: React.FC<VitLogoProps> = ({
  size = 'md',
  variant = 'dark',
  showSubtitle = true,
  className = '',
}) => {
  const sizeMap = {
    sm: { title: 'text-sm font-extrabold tracking-wider', sub: 'text-[10px] font-semibold tracking-wide' },
    md: { title: 'text-base sm:text-lg font-extrabold tracking-wider', sub: 'text-[11px] sm:text-xs font-semibold tracking-wide' },
    lg: { title: 'text-xl sm:text-2xl font-extrabold tracking-wider', sub: 'text-xs sm:text-sm font-semibold tracking-wide' },
    xl: { title: 'text-2xl sm:text-3xl font-black tracking-widest', sub: 'text-xs sm:text-sm font-bold tracking-wider' },
  };

  const currentSize = sizeMap[size];

  const textColor =
    variant === 'light' || variant === 'white' ? 'text-white' : 'text-slate-900';
  const subColor =
    variant === 'light' || variant === 'white' ? 'text-blue-100' : 'text-vit-800';

  return (
    <div className={`flex flex-col select-none ${className}`}>
      <span className={`${textColor} ${currentSize.title} uppercase leading-tight font-sans`}>
        VIT CHENNAI
      </span>
      {showSubtitle && (
        <span className={`${subColor} ${currentSize.sub} uppercase tracking-wider font-sans leading-tight mt-0.5`}>
          HOSTEL COMPLAINT MANAGEMENT PORTAL
        </span>
      )}
    </div>
  );
};

