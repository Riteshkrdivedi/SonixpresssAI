export type WaveletName = "db4" | "db6" | "haar" | "sym4" | "coif5";

export interface CompressionMetrics {
  compression_ratio: number;
  mse: number;
  snr: number;
  retained_coefficients: number;
  total_coefficients: number;
  original_size_bytes: number;
  compressed_size_bytes: number;
  size_reduction_percent: number;
}

export interface CompressionConfig {
  wavelet: WaveletName;
  level: number;
  threshold: number;
  sample_rate: number;
}

export interface AudioData {
  original_b64: string;
  compressed_b64: string;
}

export interface SpectrogramData {
  data: number[][];
  times: number[];
  frequencies: number[];
}

export interface VisualizationData {
  original_waveform: number[];
  compressed_waveform: number[];
  original_spectrogram: SpectrogramData;
  compressed_spectrogram: SpectrogramData;
  coefficient_energies: Record<string, number>;
}

export interface CompressionResult {
  metrics: CompressionMetrics;
  config: CompressionConfig;
  audio: AudioData;
  visualization: VisualizationData;
  ai_report: string | null;
}

export interface OptimizeCandidate {
  wavelet: WaveletName;
  threshold: number;
  level: number;
  cr: number;
  snr: number;
  score: number;
}

export interface AudioFeatures {
  zcr: number;
  rms: number;
  spectral_centroid: number;
  spectral_rolloff: number;
  spectral_bandwidth: number;
}

export interface OptimizeResult {
  best_config: {
    wavelet: WaveletName;
    threshold: number;
    level: number;
  };
  metrics: CompressionMetrics;
  audio: AudioData;
  all_results: OptimizeCandidate[];
  audio_features: AudioFeatures;
  ai_reasoning: string;
}

export interface AnalyzeResult {
  duration_seconds: number;
  sample_rate: number;
  num_samples: number;
  speech_characteristics: string;
  features: AudioFeatures;
  spectrogram: SpectrogramData;
  recommendation: {
    wavelet: WaveletName;
    threshold: number;
    level: number;
  };
}

export interface DenoiseResult {
  audio: {
    original_b64: string;
    denoised_b64: string;
  };
  waveforms: {
    original: number[];
    denoised: number[];
  };
}

export interface ProcessingState {
  status: "idle" | "processing" | "done" | "error";
  error: string | null;
}
