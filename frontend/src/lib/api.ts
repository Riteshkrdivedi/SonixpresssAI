import axios from "axios";

import {
  AnalyzeResult,
  CompressionResult,
  DenoiseResult,
  OptimizeResult,
  WaveletName,
} from "@/types";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  timeout: 60000,
});

function buildCompressionForm(
  file: File,
  wavelet: WaveletName,
  level: number,
  threshold: number,
) {
  const form = new FormData();
  form.append("file", file);
  form.append("wavelet", wavelet);
  form.append("level", String(level));
  form.append("threshold", String(threshold));
  return form;
}

export async function compressAudio(
  file: File,
  wavelet: WaveletName,
  level: number,
  threshold: number,
): Promise<CompressionResult> {
  const form = buildCompressionForm(file, wavelet, level, threshold);
  const { data } = await api.post<CompressionResult>("/api/compress", form);
  return data;
}

export async function autoOptimize(file: File): Promise<OptimizeResult> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<OptimizeResult>("/api/optimize", form);
  return data;
}

export async function analyzeAudio(file: File): Promise<AnalyzeResult> {
  const form = new FormData();
  form.append("file", file);
  const { data } = await api.post<AnalyzeResult>("/api/analyze", form);
  return data;
}

export async function denoiseAudio(
  file: File,
  wavelet: WaveletName,
  level: number,
): Promise<DenoiseResult> {
  const form = new FormData();
  form.append("file", file);
  form.append("wavelet", wavelet);
  form.append("level", String(level));
  const { data } = await api.post<DenoiseResult>("/api/denoise", form);
  return data;
}

export function b64ToAudioUrl(b64string: string): string {
  return URL.createObjectURL(b64ToBlob(b64string));
}

export function b64ToBlob(b64string: string): Blob {
  return new Blob([Uint8Array.from(atob(b64string), (c) => c.charCodeAt(0))], {
    type: "audio/wav",
  });
}

export function downloadB64Audio(b64string: string, filename: string): void {
  const url = b64ToAudioUrl(b64string);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export function formatApiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") {
      return detail;
    }

    if (
      error.code === "ECONNABORTED" ||
      error.message.includes("Network Error")
    ) {
      return "Backend unavailable. Make sure the server is running.";
    }
  }

  return "Something went wrong while processing your audio.";
}
