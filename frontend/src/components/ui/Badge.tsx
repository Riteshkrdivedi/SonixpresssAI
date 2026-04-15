import { PropsWithChildren } from "react";

interface BadgeProps extends PropsWithChildren {
  className?: string;
}

export function Badge({ children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border border-white/15 bg-white/10 px-2 py-1 text-xs font-medium text-white/90 ${className}`}
    >
      {children}
    </span>
  );
}
