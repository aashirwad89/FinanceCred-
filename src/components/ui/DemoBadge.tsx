import React from 'react';
import { LuSparkles } from 'react-icons/lu';

export const DemoBadge: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  if (compact) {
    return (
      <span
        title="Fictional demonstration dataset for showcase purposes"
        className="inline-flex items-center gap-1 rounded-full border border-[#EAE0C8] bg-[#FBF7EE] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#8C6D32]"
      >
        <LuSparkles className="h-3 w-3" />
        Demo Data
      </span>
    );
  }

  return (
    <div className="flex items-center gap-2.5 rounded-lg border border-[#EAE0C8] bg-[#FBF7EE]/85 px-3.5 py-2 text-xs text-[#725724]">
      <LuSparkles className="h-4 w-4 shrink-0 text-[#B89352]" />
      <p className="leading-relaxed">
        <strong className="font-semibold text-[#5C451A]">Fictional Showcase Environment:</strong>{' '}
        All investor profiles, startup ventures, and financial figures are realistic fictional
        demo data created for interactive evaluation—not real-world investment offers.
      </p>
    </div>
  );
};
