"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";

interface CoefficientChartProps {
  energies: Record<string, number>;
}

export function CoefficientChart({ energies }: CoefficientChartProps) {
  const data = Object.entries(energies).map(([name, value]) => ({
    name,
    value,
  }));

  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-white/90">
        Wavelet Coefficient Energy Distribution
      </p>
      <div className="mt-3 h-80 w-full">
        <ResponsiveContainer>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ left: 24, right: 24 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.1)"
            />
            <XAxis type="number" stroke="rgba(255,255,255,0.6)" />
            <YAxis
              dataKey="name"
              type="category"
              stroke="rgba(255,255,255,0.6)"
              width={100}
            />
            <Tooltip
              contentStyle={{
                background: "#11121a",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            />
            <Bar dataKey="value" fill="#8b5cf6" radius={[0, 8, 8, 0]}>
              <LabelList
                dataKey="value"
                position="right"
                formatter={(v: number) => v.toFixed(3)}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
