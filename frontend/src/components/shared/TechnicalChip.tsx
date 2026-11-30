import React, { useEffect, useState } from 'react';
import { Copy, Check } from 'lucide-react';

export interface TechnicalChipProps {
  value: string;
  label?: string;
  truncateLength?: number;
  copyable?: boolean;
  variant?: 'code' | 'evidence' | 'commit' | 'neutral';
  className?: string;
}

export const TechnicalChip: React.FC<TechnicalChipProps> = ({
  value,
  label,
  truncateLength,
  copyable = true,
  variant = 'neutral',
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const [feedback, setFeedback] = useState('');
  useEffect(() => {
    if (!feedback) return;
    const timer = setTimeout(() => { setCopied(false); setFeedback(''); }, 1800);
    return () => clearTimeout(timer);
  }, [feedback]);

  const displayValue = truncateLength && value.length > truncateLength
    ? `${value.substring(0, truncateLength)}...`
    : value;

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setFeedback('Copied to clipboard');
    } catch {
      setFeedback('Could not access clipboard');
    }
  };

  const variantStyles = {
    code: 'bg-surface text-ink border-line',
    evidence: 'bg-surface text-link border-line',
    commit: 'bg-surface text-link border-line',
    neutral: 'bg-surface text-secondary border-line',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded border font-mono text-xs tabular-nums ${variantStyles[variant]} ${className}`}
      title={value}
    >
      {label && <span className="text-muted font-sans font-medium text-[11px]">{label}:</span>}
      <span className="select-all">{displayValue}</span>
      {feedback && <span role="status" className="copy-toast">{feedback}</span>}
      {copyable && (
        <button
          type="button"
          onClick={handleCopy}
          className="text-muted hover:text-ink transition-colors focus:outline-none"
          title={`Copy ${label || 'value'}: ${value}`}
        >
          {copied ? <Check className="w-3 h-3 text-[#4FA88A]" /> : <Copy className="w-3 h-3" />}
        </button>
      )}
    </span>
  );
};
