"use client";

import { useEffect, useRef } from "react";

import { Card } from "@/components/ui/Card";
import { SpectrogramData } from "@/types";

interface SpectrogramProps {
  original: SpectrogramData;
  compressed: SpectrogramData;
}

function colorFor(value: number, min: number, max: number): string {
  const normalized = (value - min) / (max - min || 1);
  const r = Math.round(255 * Math.max(0, Math.min(1, normalized * 1.4 - 0.4)));
  const g = Math.round(255 * Math.max(0, Math.min(1, normalized * 1.3)));
  const b = Math.round(200 * (1 - normalized) + 30);
  return `rgb(${r}, ${g}, ${b})`;
}

function draw(canvas: HTMLCanvasElement, spectrogram: SpectrogramData) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rows = spectrogram.data.length;
  const cols = rows > 0 ? spectrogram.data[0].length : 0;

  canvas.width = Math.max(cols, 1);
  canvas.height = Math.max(rows, 1);

  const flat = spectrogram.data.flat();
  const min = Math.min(...flat);
  const max = Math.max(...flat);

  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      ctx.fillStyle = colorFor(spectrogram.data[y][x], min, max);
      ctx.fillRect(x, rows - y, 1, 1);
    }
  }
}

function SpectrogramCanvas({
  data,
  title,
}: {
  data: SpectrogramData;
  title: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (canvasRef.current) {
      draw(canvasRef.current, data);
    }
  }, [data]);

  return (
    <div>
      <p className="mb-2 text-xs uppercase tracking-wide text-white/50">
        {title}
      </p>
      <canvas
        className="h-56 w-full rounded-control border border-white/10 bg-black/30"
        ref={canvasRef}
      />
      <div className="mt-2 flex justify-between text-[11px] text-white/45">
        <span>Time</span>
        <span>Frequency (Hz)</span>
      </div>
    </div>
  );
}

export function Spectrogram({ original, compressed }: SpectrogramProps) {
  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-white/90">
        Spectrogram Comparison
      </p>
      <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SpectrogramCanvas data={original} title="Original" />
        <SpectrogramCanvas data={compressed} title="Compressed" />
      </div>
    </Card>
  );
}
