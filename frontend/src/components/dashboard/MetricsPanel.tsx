import { Card } from "@/components/ui/Card";
import { CompressionMetrics } from "@/types";

interface MetricsPanelProps {
  metrics: CompressionMetrics;
}

function mseColor(mse: number): string {
  if (mse < 0.00001) return "text-success";
  if (mse < 0.0001) return "text-warning";
  return "text-danger";
}

function snrColor(snr: number): string {
  if (snr > 14) return "text-success";
  if (snr > 10) return "text-warning";
  return "text-danger";
}

export function MetricsPanel({ metrics }: MetricsPanelProps) {
  const cards = [
    {
      label: "Compression Ratio",
      value: `${metrics.compression_ratio.toFixed(2)}x`,
      color: "text-accentLight",
    },
    {
      label: "MSE",
      value: metrics.mse.toFixed(6),
      color: mseColor(metrics.mse),
    },
    {
      label: "SNR",
      value: `${metrics.snr.toFixed(2)} dB`,
      color: snrColor(metrics.snr),
    },
    {
      label: "Size Saved",
      value: `${metrics.size_reduction_percent.toFixed(1)}%`,
      color: "text-success",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="p-4">
          <p className="text-xs uppercase tracking-wide text-white/45">
            {card.label}
          </p>
          <p className={`mt-1 text-2xl font-semibold ${card.color}`}>
            {card.value}
          </p>
        </Card>
      ))}
    </div>
  );
}
