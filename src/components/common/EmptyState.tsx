import React from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';

interface StateBoxProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  variant?: 'empty' | 'error';
}

export function StateBox({ title, description, action, variant = 'empty' }: StateBoxProps) {
  const isError = variant === 'error';
  return (
    <div
      className={`rounded border p-6 flex flex-col items-center justify-center text-center gap-2 ${
        isError
          ? 'bg-[#EF4444]/8 border-[#EF4444]/30 text-[#F87171]'
          : 'bg-[#161B21] border-[#2A333D] text-[#9BA8B5]'
      }`}
    >
      {isError ? (
        <AlertTriangle className="w-6 h-6 text-[#F87171]" />
      ) : (
        <Inbox className="w-6 h-6 text-[#687786]" />
      )}
      <h3 className="text-[14px] font-semibold text-[#E6EBF0]">{title}</h3>
      <p className="text-[12px] text-[#9BA8B5] max-w-md">{description}</p>
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function TableSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-2 p-3 bg-[#101317] rounded border border-[#2A333D]">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-8 bg-[#1C232B] rounded animate-pulse" />
      ))}
    </div>
  );
}
