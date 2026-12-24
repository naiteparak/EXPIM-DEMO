import type { ReactNode } from 'react';
export function ValueLine({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 text-sm">
      <span className="text-slate-500">{label}</span>
      <strong className="text-right">{children}</strong>
    </div>
  );
}
