"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Card } from "@/components/ui/Card";

interface WaveformProps {
  original: number[];
  compressed: number[];
}

function buildSeries(original: number[], compressed: number[]) {
  const points = Math.min(original.length, compressed.length, 1000);
  if (points === 0) return [];

  const out = [];
  for (let i = 0; i < points; i += 1) {
    const idx = Math.floor((i / points) * (original.length - 1));
    const cidx = Math.floor((i / points) * (compressed.length - 1));
    out.push({
      time: (i / 100).toFixed(2),
      original: original[idx],
      compressed: compressed[cidx],
    });
  }

  return out;
}

export function Waveform({ original, compressed }: WaveformProps) {
  const data = buildSeries(original, compressed);

  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-white/90">Waveform Comparison</p>
      <div className="mt-3 h-80 w-full">
        <ResponsiveContainer>
          <LineChart data={data}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="rgba(255,255,255,0.1)"
            />
            <XAxis dataKey="time" stroke="rgba(255,255,255,0.6)" />
            <YAxis stroke="rgba(255,255,255,0.6)" />
            <Tooltip
              contentStyle={{
                background: "#11121a",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="original"
              stroke="#7c3aed"
              dot={false}
              strokeWidth={1.5}
            />
            <Line
              type="monotone"
              dataKey="compressed"
              stroke="#10b981"
              dot={false}
              strokeWidth={1.5}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
