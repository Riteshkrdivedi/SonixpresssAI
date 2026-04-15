"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { Download, Pause, Play } from "lucide-react";
import WaveSurfer from "wavesurfer.js";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { b64ToBlob, downloadB64Audio } from "@/lib/api";

interface AudioPlayerProps {
  label: "Original" | "Compressed";
  b64Audio: string;
  allowDownload?: boolean;
  filename?: string;
  fileSizeBytes?: number;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AudioPlayer({
  label,
  b64Audio,
  allowDownload,
  filename = "compressed.wav",
  fileSizeBytes,
}: AudioPlayerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const waveSurferRef = useRef<WaveSurfer | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const audioBlob = useMemo(() => b64ToBlob(b64Audio), [b64Audio]);

  useEffect(() => {
    if (!containerRef.current) return;

    const waveSurfer = WaveSurfer.create({
      container: containerRef.current,
      waveColor: "#7c3aed",
      progressColor: "#a78bfa",
      cursorColor: "#ffffff40",
      barWidth: 2,
      barRadius: 2,
      height: 80,
      normalize: true,
    });
    waveSurferRef.current = waveSurfer;

    let isDisposed = false;

    void waveSurfer.loadBlob(audioBlob).catch(() => {
      if (!isDisposed) {
        setDuration(0);
      }
    });

    waveSurfer.on("ready", () => {
      setDuration(waveSurfer.getDuration());
    });

    waveSurfer.on("timeupdate", (current) => {
      setTime(current);
    });

    waveSurfer.on("play", () => setIsPlaying(true));
    waveSurfer.on("pause", () => setIsPlaying(false));
    waveSurfer.on("finish", () => setIsPlaying(false));

    return () => {
      isDisposed = true;

      try {
        waveSurfer.destroy();
      } catch {
        // Cleanup can race with decode/load in React strict mode.
      }

      waveSurferRef.current = null;
    };
  }, [audioBlob]);

  const togglePlay = () => {
    waveSurferRef.current?.playPause();
  };

  return (
    <Card className="p-4">
      <p className="text-sm font-semibold text-white/90">{label} Audio</p>
      <div
        ref={containerRef}
        className="mt-3 rounded-control bg-black/25 p-2"
      />

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={togglePlay}>
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4" />
          )}
          {isPlaying ? "Pause" : "Play"}
        </Button>

        {allowDownload && (
          <Button
            variant="ghost"
            onClick={() => downloadB64Audio(b64Audio, filename)}
          >
            <Download className="h-4 w-4" />
            Download
          </Button>
        )}

        <span className="text-xs text-white/50">
          {formatTime(time)} / {formatTime(duration)}
        </span>
      </div>

      {fileSizeBytes !== undefined && (
        <p className="mt-2 text-xs text-white/45">
          Size: {(fileSizeBytes / 1024).toFixed(1)} KB
        </p>
      )}
    </Card>
  );
}
