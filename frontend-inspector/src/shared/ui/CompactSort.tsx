import { ArrowUpDown } from 'lucide-react';

export interface CompactSortOption {
  value: string;
  label: string;
}

interface CompactSortProps {
  value: string;
  options: readonly CompactSortOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function CompactSort({ value, options, onChange, className = '' }: CompactSortProps) {
  return (
    <div className={`relative inline-flex w-full items-center lg:w-auto ${className}`}>
      <ArrowUpDown className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--color-text-secondary))]" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-[rgb(var(--color-border))] bg-[rgb(var(--color-bg))] py-2 pl-9 pr-8 text-sm text-[rgb(var(--color-text))] focus:border-accent-400 focus:outline-none focus:ring-2 focus:ring-accent-400/20 lg:min-w-[220px]"
      >
        {options.map((opt) => (
          <option key={opt.value || 'default'} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
