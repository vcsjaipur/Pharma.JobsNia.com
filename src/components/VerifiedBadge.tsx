import { BadgeCheck } from 'lucide-react';

interface VerifiedBadgeProps {
  label?: string;
  compact?: boolean;
}

export function VerifiedBadge({
  label = 'Verified By VCS',
  compact = false,
}: VerifiedBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 font-medium text-[#1D6FD8] ${
        compact ? 'text-xs' : 'text-[13px]'
      }`}
      title="100% Verified Corporate Pharma Job — Verified By Vardhman Consultancy Services"
    >
      <BadgeCheck className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-4 w-4 shrink-0'} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
