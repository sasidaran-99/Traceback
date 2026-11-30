import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center rounded-xl border border-dashed border-line bg-surface font-sans ${className}`}
    >
      <div className="p-3 rounded-xl bg-raised text-link mb-3 border border-line">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="text-sm font-semibold text-ink mb-1 font-sans">{title}</h3>
      <p className="text-xs text-muted max-w-sm mb-4 leading-relaxed font-sans">{description}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#3A6C96] text-white hover:bg-[#457CAB] transition-colors shadow-xs cursor-pointer font-sans"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
