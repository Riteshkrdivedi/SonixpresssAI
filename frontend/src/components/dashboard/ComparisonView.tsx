import { PropsWithChildren, ReactNode } from "react";

interface ComparisonViewProps extends PropsWithChildren {
  left: ReactNode;
  right: ReactNode;
}

export function ComparisonView({ left, right }: ComparisonViewProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      {left}
      {right}
    </div>
  );
}
