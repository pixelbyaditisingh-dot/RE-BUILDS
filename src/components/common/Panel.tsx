import React from 'react';

interface PanelProps {
  children: React.ReactNode;
  className?: string;
  elevated?: boolean;
}

export function Panel({ children, className = '', elevated = false }: PanelProps) {
  return (
    <div
      className={`rounded border border-[#2A333D] ${
        elevated ? 'bg-[#1C232B]' : 'bg-[#161B21]'
      } ${className}`}
    >
      {children}
    </div>
  );
}
