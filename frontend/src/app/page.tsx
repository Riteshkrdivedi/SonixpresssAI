"use client";

import { Github, Sparkles } from "lucide-react";

import { ParameterPanel } from "@/components/controls/ParameterPanel";
import { RecordButton } from "@/components/controls/RecordButton";
import { UploadZone } from "@/components/controls/UploadZone";
import { AudioPlayer } from "@/components/dashboard/AudioPlayer";
import { ComparisonView } from "@/components/dashboard/ComparisonView";
import { MetricsPanel } from "@/components/dashboard/MetricsPanel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CoefficientChart } from "@/components/visualizer/CoefficientChart";
import { Spectrogram } from "@/components/visualizer/Spectrogram";
import { Waveform } from "@/components/visualizer/Waveform";
import { useCompression } from "@/hooks/useCompression";

const tabs = [
  { key: "waveform", label: "Waveform" },
  { key: "spectrogram", label: "Spectrogram" },
  { key: "coefficients", label: "Coefficients" },
] as const;

export default function HomePage() {
  const {
    state,
    hasResult,
    setFile,
    setParams,
    setActiveTab,
    compress,
    optimize,
  } = useCompression();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-8 rounded-card border border-cardBorder bg-card p-6 backdrop-blur-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              WavePress
            </h1>
            <p className="mt-1 text-sm text-white/65">
              AI-powered speech compression with wavelet intelligence
            </p>
          </div>
          <a
            href="https://github.com/Riteshkrdivedi/SonixpresssAI"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-control border border-white/15 bg-white/5 px-3 py-2 text-sm text-white/80 hover:bg-white/10"
          >
            <Github className="h-4 w-4" />
            GitHub
          </a>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <UploadZone file={state.file} onFile={setFile} />
          <Card className="p-4">
            <RecordButton onRecording={setFile} />
          </Card>
        </div>

        <ParameterPanel
          wavelet={state.wavelet}
          level={state.level}
          threshold={state.threshold}
          denoiseEnabled={state.denoiseEnabled}
          disabled={state.status === "processing"}
          onChange={setParams}
        />
      </section>

      <section className="mt-4 flex flex-wrap gap-3">
        <Button
          onClick={compress}
          disabled={state.status === "processing" || !state.file}
        >
          Compress Now
        </Button>
        <Button
          variant="secondary"
          onClick={optimize}
          disabled={state.status === "processing" || !state.file}
        >
          <Sparkles className="h-4 w-4" />
          Auto Optimize
        </Button>

        {state.status === "processing" && (
          <Badge className="border-accent/30 bg-accent/20">
            {state.statusText || "Processing..."}
          </Badge>
        )}
      </section>

      {state.error && (
        <p className="mt-3 rounded-control border border-red-400/30 bg-red-400/10 px-3 py-2 text-sm text-red-200">
          {state.error}
        </p>
      )}

      {hasResult && state.result && (
        <section className="mt-8 space-y-4">
          <MetricsPanel metrics={state.result.metrics} />

          <ComparisonView
            left={
              <AudioPlayer
                label="Original"
                b64Audio={state.result.audio.original_b64}
                fileSizeBytes={state.result.metrics.original_size_bytes}
              />
            }
            right={
              <AudioPlayer
                label="Compressed"
                b64Audio={state.result.audio.compressed_b64}
                allowDownload
                filename="wavepress-compressed.wav"
                fileSizeBytes={state.result.metrics.compressed_size_bytes}
              />
            }
          />

          <Card className="p-4">
            <div className="mb-3 flex gap-2">
              {tabs.map((tab) => (
                <Button
                  key={tab.key}
                  variant={state.activeTab === tab.key ? "primary" : "ghost"}
                  onClick={() => setActiveTab(tab.key)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>

            {state.activeTab === "waveform" && (
              <Waveform
                original={state.result.visualization.original_waveform}
                compressed={state.result.visualization.compressed_waveform}
              />
            )}

            {state.activeTab === "spectrogram" && (
              <Spectrogram
                original={state.result.visualization.original_spectrogram}
                compressed={state.result.visualization.compressed_spectrogram}
              />
            )}

            {state.activeTab === "coefficients" && (
              <CoefficientChart
                energies={state.result.visualization.coefficient_energies}
              />
            )}
          </Card>

          {state.result.ai_report && (
            <Card className="border-accent/30 bg-accent/10 p-4">
              <p className="mb-2 flex items-center gap-2 text-sm font-semibold text-accentLight">
                <Sparkles className="h-4 w-4" /> AI Analysis
              </p>
              <p className="text-sm italic text-white/85">
                {state.result.ai_report}
              </p>
            </Card>
          )}
        </section>
      )}

      {state.optimizeResult && (
        <section className="mt-6 space-y-3">
          <Card className="p-4">
            <p className="mb-2 text-sm font-semibold text-accentLight">
              Auto Optimizer Reasoning
            </p>
            <p className="text-sm text-white/80">
              {state.optimizeResult.ai_reasoning}
            </p>
          </Card>

          <Card className="overflow-x-auto p-4">
            <table className="w-full text-sm">
              <thead className="text-left text-white/55">
                <tr>
                  <th className="pb-2">Wavelet</th>
                  <th className="pb-2">Level</th>
                  <th className="pb-2">Threshold</th>
                  <th className="pb-2">CR</th>
                  <th className="pb-2">SNR</th>
                  <th className="pb-2">Score</th>
                </tr>
              </thead>
              <tbody>
                {state.optimizeResult.all_results.map((row, index) => (
                  <tr
                    key={`${row.wavelet}-${row.level}-${row.threshold}-${index}`}
                    className={
                      index === 0 ? "bg-accent/15" : "border-t border-white/10"
                    }
                  >
                    <td className="py-2">{row.wavelet}</td>
                    <td className="py-2">{row.level}</td>
                    <td className="py-2">{row.threshold.toFixed(2)}</td>
                    <td className="py-2">{row.cr.toFixed(2)}x</td>
                    <td className="py-2">{row.snr.toFixed(2)} dB</td>
                    <td className="py-2">{row.score.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </section>
      )}
    </main>
  );
}
