import { PropsWithChildren } from "react";

interface CardProps extends PropsWithChildren {
  className?: string;
}

export function Card({ children, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-card border border-cardBorder bg-card backdrop-blur-md ${className}`}
    >
      {children}
    </div>
  );
}
