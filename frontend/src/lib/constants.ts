import { WaveletName } from "@/types";

export interface WaveletOption {
  value: WaveletName;
  label: string;
  description: string;
}

export const WAVELET_OPTIONS: WaveletOption[] = [
  { value: "db4", label: "db4", description: "Best all-rounder for speech." },
  {
    value: "db6",
    label: "db6",
    description: "Preserves high-frequency detail.",
  },
  {
    value: "haar",
    label: "haar",
    description: "Fast and aggressive compression.",
  },
  {
    value: "sym4",
    label: "sym4",
    description: "Balanced smoothness and detail.",
  },
  {
    value: "coif5",
    label: "coif5",
    description: "Great for smooth voiced audio.",
  },
];

export const DEFAULT_PARAMS = {
  wavelet: "db4" as WaveletName,
  level: 4,
  threshold: 0.05,
};

export const PRESETS = {
  highQuality: { wavelet: "db4" as WaveletName, level: 3, threshold: 0.02 },
  balanced: { wavelet: "db4" as WaveletName, level: 4, threshold: 0.05 },
  maxCompression: { wavelet: "haar" as WaveletName, level: 5, threshold: 0.08 },
};
