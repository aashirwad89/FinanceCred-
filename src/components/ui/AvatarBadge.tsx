import React from 'react';

interface AvatarBadgeProps {
  initials: string;
  tone?: 'emerald' | 'navy' | 'champagne' | 'slate' | 'teal';
  size?: 'sm' | 'md' | 'lg';
}

const toneClasses: Record<NonNullable<AvatarBadgeProps['tone']>, string> = {
  emerald: 'bg-[#ECF9F6] text-[#117864] border-[#BCEBE0]',
  navy: 'bg-[#EEF2F7] text-[#0B172A] border-[#D4DDE9]',
  champagne: 'bg-[#FBF7EE] text-[#8B6C31] border-[#E7DABF]',
  slate: 'bg-[#F3F4F6] text-[#334155] border-[#DCE0E5]',
  teal: 'bg-[#ECFEFF] text-[#0F766E] border-[#BBEBE8]',
};

const sizeClasses: Record<NonNullable<AvatarBadgeProps['size']>, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
};

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  initials,
  tone = 'navy',
  size = 'md',
}) => {
  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-lg border font-display font-semibold tracking-tight ${toneClasses[tone]} ${sizeClasses[size]}`}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
};
