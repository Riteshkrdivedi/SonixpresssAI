"use client";

import { Upload, X } from "lucide-react";
import { useDropzone } from "react-dropzone";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

interface UploadZoneProps {
  file: File | null;
  onFile: (file: File | null) => void;
}

export function UploadZone({ file, onFile }: UploadZoneProps) {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "audio/wav": [".wav"] },
    maxFiles: 1,
    onDrop: (acceptedFiles) => {
      onFile(acceptedFiles[0] ?? null);
    },
  });

  return (
    <Card className="p-5">
      <div
        {...getRootProps()}
        className={`cursor-pointer rounded-control border border-dashed p-8 text-center transition ${
          isDragActive
            ? "border-accent bg-accent/15 shadow-glow"
            : "border-white/20 bg-white/5 hover:border-white/35"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="mx-auto mb-3 h-7 w-7 text-white/70" />
        <p className="text-sm text-white/90">
          Drop your WAV file here or click to browse
        </p>
        <p className="mt-1 text-xs text-white/50">
          Only .wav files are supported
        </p>
      </div>

      {file && (
        <div className="mt-4 flex items-center justify-between rounded-control bg-white/8 px-3 py-2 text-sm text-white/85">
          <div>
            <p className="font-medium">{file.name}</p>
            <p className="text-xs text-white/55">
              {(file.size / 1024).toFixed(1)} KB
            </p>
          </div>
          <Button variant="ghost" onClick={() => onFile(null)}>
            <X className="h-4 w-4" />
            Clear
          </Button>
        </div>
      )}
    </Card>
  );
}
