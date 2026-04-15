"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Slider } from "@/components/ui/Slider";
import { PRESETS, WAVELET_OPTIONS } from "@/lib/constants";
import { WaveletName } from "@/types";

interface ParameterPanelProps {
  wavelet: WaveletName;
  level: number;
  threshold: number;
  denoiseEnabled: boolean;
  disabled?: boolean;
  onChange: (
    patch: Partial<{
      wavelet: WaveletName;
      level: number;
      threshold: number;
      denoiseEnabled: boolean;
    }>,
  ) => void;
}

export function ParameterPanel({
  wavelet,
  level,
  threshold,
  denoiseEnabled,
  disabled,
  onChange,
}: ParameterPanelProps) {
  return (
    <Card className="p-5">
      <p className="text-sm font-semibold text-white/95">
        Compression Parameters
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {WAVELET_OPTIONS.map((option) => (
          <button
            key={option.value}
            disabled={disabled}
            onClick={() => onChange({ wavelet: option.value })}
            className={`rounded-control border px-3 py-2 text-left transition ${
              wavelet === option.value
                ? "border-accent bg-accent/20"
                : "border-white/15 bg-white/5 hover:border-white/35"
            }`}
          >
            <p className="text-sm font-semibold text-white/95">
              {option.label}
            </p>
            <p className="mt-1 text-xs text-white/55">{option.description}</p>
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-white/80">Level</span>
            <span className="text-white/90">{level}</span>
          </div>
          <Slider
            value={level}
            min={1}
            max={5}
            onChange={(value) => onChange({ level: value })}
          />
          <div className="mt-1 flex justify-between text-xs text-white/45">
            <span>coarse</span>
            <span>fine</span>
          </div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-white/80">Threshold</span>
            <span className="text-white/90">{threshold.toFixed(2)}</span>
          </div>
          <Slider
            value={threshold}
            min={0.01}
            max={0.1}
            step={0.01}
            onChange={(value) =>
              onChange({ threshold: Number(value.toFixed(2)) })
            }
          />
        </div>
      </div>

      <label className="mt-4 flex cursor-pointer items-center justify-between rounded-control border border-white/15 bg-white/5 px-3 py-2 text-sm text-white/85">
        <span>Denoise before compression</span>
        <input
          type="checkbox"
          checked={denoiseEnabled}
          onChange={(e) => onChange({ denoiseEnabled: e.target.checked })}
          className="h-4 w-4 accent-accent"
        />
      </label>

      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Button variant="ghost" onClick={() => onChange(PRESETS.highQuality)}>
          High Quality
        </Button>
        <Button variant="ghost" onClick={() => onChange(PRESETS.balanced)}>
          Balanced
        </Button>
        <Button
          variant="ghost"
          onClick={() => onChange(PRESETS.maxCompression)}
        >
          Max Compression
        </Button>
      </div>

      <p className="mt-3 flex items-center gap-2 text-xs text-white/50">
        <Sparkles className="h-3.5 w-3.5" />
        Use Auto Optimize for AI-recommended parameters.
      </p>
    </Card>
  );
}
