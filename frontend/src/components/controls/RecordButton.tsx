"use client";

import { Mic, Square } from "lucide-react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

interface RecordButtonProps {
  onRecording: (file: File) => void;
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function RecordButton({ onRecording }: RecordButtonProps) {
  const {
    isRecording,
    elapsedSeconds,
    recordedDuration,
    startRecording,
    stopRecording,
  } = useAudioRecorder();

  const toggleRecording = async () => {
    if (!isRecording) {
      await startRecording();
      return;
    }

    const file = await stopRecording();
    onRecording(file);
  };

  return (
    <div className="flex items-center gap-3">
      <Button
        variant={isRecording ? "secondary" : "ghost"}
        onClick={toggleRecording}
      >
        {isRecording ? (
          <Square className="h-4 w-4" />
        ) : (
          <Mic className="h-4 w-4" />
        )}
        {isRecording ? "Stop Recording" : "Record Audio"}
      </Button>

      {isRecording && (
        <Badge className="gap-2 border-red-400/40 bg-red-400/20 text-red-100">
          <span className="h-2 w-2 rounded-full bg-red-400 animate-pulseDot" />
          {formatTime(elapsedSeconds)}
        </Badge>
      )}

      {recordedDuration !== null && !isRecording && (
        <Badge className="text-white/70">
          Recorded: {formatTime(recordedDuration)}
        </Badge>
      )}
    </div>
  );
}
