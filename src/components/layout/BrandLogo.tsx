import React from 'react';

interface BrandLogoProps {
  collapsed?: boolean;
  size?: 'sm' | 'md';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  collapsed = false,
  size = 'md',
}) => {
  const boxSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${boxSize} relative flex shrink-0 items-center justify-center rounded-[10px] border border-[#1E334E] bg-[#0B172A] shadow-xs`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 28 28" className="h-5 w-5" fill="none">
          <path
            d="M7 19.5V8.5H19.5"
            stroke="#FAFAF7"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7 14H15.5"
            stroke="#20B99A"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="19.5" cy="18.5" r="2.5" fill="#C4A362" />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-[15px] font-bold tracking-tight text-[#0B172A]">
            Finance<span className="text-[#20B99A]">Cred</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#8794A6]">
            Capital Readiness
          </span>
        </div>
      )}
    </div>
  );
};
