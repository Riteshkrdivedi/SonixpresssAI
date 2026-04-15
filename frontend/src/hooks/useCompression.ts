"use client";

import { useMemo, useState } from "react";

import {
  autoOptimize,
  b64ToBlob,
  compressAudio,
  denoiseAudio,
  formatApiError,
} from "@/lib/api";
import { DEFAULT_PARAMS } from "@/lib/constants";
import { CompressionResult, OptimizeResult, WaveletName } from "@/types";

interface CompressionState {
  file: File | null;
  wavelet: WaveletName;
  level: number;
  threshold: number;
  denoiseEnabled: boolean;
  status: "idle" | "processing" | "done" | "error";
  statusText: string;
  error: string | null;
  result: CompressionResult | null;
  optimizeResult: OptimizeResult | null;
  activeTab: "waveform" | "spectrogram" | "coefficients";
}

const initialState: CompressionState = {
  file: null,
  wavelet: DEFAULT_PARAMS.wavelet,
  level: DEFAULT_PARAMS.level,
  threshold: DEFAULT_PARAMS.threshold,
  denoiseEnabled: false,
  status: "idle",
  statusText: "",
  error: null,
  result: null,
  optimizeResult: null,
  activeTab: "waveform",
};

export function useCompression() {
  const [state, setState] = useState<CompressionState>(initialState);

  const setFile = (file: File | null) => {
    setState((prev) => ({ ...prev, file, error: null }));
  };

  const setParams = (
    patch: Partial<
      Pick<
        CompressionState,
        "wavelet" | "level" | "threshold" | "denoiseEnabled"
      >
    >,
  ) => {
    setState((prev) => ({ ...prev, ...patch }));
  };

  const setActiveTab = (activeTab: CompressionState["activeTab"]) => {
    setState((prev) => ({ ...prev, activeTab }));
  };

  const compress = async () => {
    if (!state.file) {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "Please upload a .wav file.",
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        status: "processing",
        statusText: prev.denoiseEnabled ? "Denoising..." : "Compressing...",
        error: null,
      }));

      let fileToProcess = state.file;
      if (state.denoiseEnabled) {
        const denoiseResult = await denoiseAudio(
          state.file,
          state.wavelet,
          state.level,
        );
        const denoisedBlob = b64ToBlob(denoiseResult.audio.denoised_b64);
        fileToProcess = new File([denoisedBlob], "denoised.wav", {
          type: "audio/wav",
        });
      }

      setState((prev) => ({ ...prev, statusText: "Compressing..." }));
      const result = await compressAudio(
        fileToProcess,
        state.wavelet,
        state.level,
        state.threshold,
      );

      setState((prev) => ({
        ...prev,
        status: "done",
        statusText: "",
        result,
        error: null,
      }));
    } catch (error: unknown) {
      setState((prev) => ({
        ...prev,
        status: "error",
        statusText: "",
        error: formatApiError(error),
      }));
    }
  };

  const optimize = async () => {
    if (!state.file) {
      setState((prev) => ({
        ...prev,
        status: "error",
        error: "Please upload a .wav file.",
      }));
      return;
    }

    try {
      setState((prev) => ({
        ...prev,
        status: "processing",
        statusText: "Analyzing...",
        error: null,
      }));
      const optimizeResult = await autoOptimize(state.file);

      setState((prev) => ({
        ...prev,
        optimizeResult,
        wavelet: optimizeResult.best_config.wavelet,
        level: optimizeResult.best_config.level,
        threshold: optimizeResult.best_config.threshold,
        status: "done",
        statusText: "",
        error: null,
      }));
    } catch (error: unknown) {
      setState((prev) => ({
        ...prev,
        status: "error",
        statusText: "",
        error: formatApiError(error),
      }));
    }
  };

  const reset = () => {
    setState(initialState);
  };

  const hasResult = useMemo(() => !!state.result, [state.result]);

  return {
    state,
    hasResult,
    setFile,
    setParams,
    setActiveTab,
    compress,
    optimize,
    reset,
  };
}
