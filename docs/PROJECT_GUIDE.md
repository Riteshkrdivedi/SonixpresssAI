# WavePress Project Guide

This document explains how WavePress works end to end, how the codebase is organized, and how to describe the system clearly in an interview.

## 1. What WavePress Is

WavePress is a full-stack web application for compressing speech audio with Discrete Wavelet Transform (DWT). The user uploads a `.wav` file, chooses compression parameters or lets the app recommend them, and receives:

- A compressed WAV file
- Compression metrics such as Compression Ratio, MSE, and SNR
- Waveform, spectrogram, and coefficient visualizations
- An optional Claude-generated plain-English explanation

The project combines digital signal processing, audio feature extraction, and a modern web UI.

## 2. High-Level Architecture

WavePress has two main parts:

- Backend: FastAPI service that performs audio preprocessing, DWT compression, denoising, optimization, analysis, and AI report generation
- Frontend: Next.js 14 app that handles upload, controls, visualization, playback, and state management

### System Flow

```mermaid
flowchart LR
  A[User uploads WAV] --> B[Frontend validates file]
  B --> C[Backend /api/analyze or /api/compress]
  C --> D[Audio preprocessing]
  D --> E[DWT processing / optimizer / denoiser]
  E --> F[Metrics + base64 audio + visual data]
  F --> G[Frontend renders cards, charts, and players]
  F --> H[Optional Claude report]
```

### Why this design works

- The DSP-heavy code stays in Python where scientific libraries are strong.
- The UI stays in TypeScript/React where rich interaction is easier.
- The API boundary keeps the system modular and easier to explain or extend.

## 3. Repository Structure

The repository is split into backend, frontend, and deployment config:

- [backend/](../backend)
- [frontend/](../frontend)
- [render.yaml](../render.yaml)
- [docker-compose.yml](../docker-compose.yml)
- [README.md](../README.md)

### Backend Structure

- [backend/app/main.py](../backend/app/main.py) - FastAPI entry point and router registration
- [backend/app/api/](../backend/app/api) - HTTP endpoints
- [backend/app/core/](../backend/app/core) - DSP and signal-processing logic
- [backend/app/utils/](../backend/app/utils) - audio/file helper utilities

### Frontend Structure

- [frontend/src/app/page.tsx](../frontend/src/app/page.tsx) - main single-page app
- [frontend/src/app/layout.tsx](../frontend/src/app/layout.tsx) - root layout and metadata
- [frontend/src/components/](../frontend/src/components) - UI and visualization components
- [frontend/src/hooks/](../frontend/src/hooks) - app state and recording logic
- [frontend/src/lib/](../frontend/src/lib) - API client and constants
- [frontend/src/types/](../frontend/src/types) - shared TypeScript types

## 4. Backend Architecture

### Entry Point

The backend starts in [backend/app/main.py](../backend/app/main.py).

Responsibilities:

- Load environment variables
- Create the FastAPI app
- Enable CORS so the frontend can call the API from another origin
- Register the API routers
- Provide a simple `/health` endpoint

### API Endpoints

There are four main endpoints:

- `POST /api/compress` in [backend/app/api/compress.py](../backend/app/api/compress.py)
- `POST /api/optimize` in [backend/app/api/optimize.py](../backend/app/api/optimize.py)
- `POST /api/analyze` in [backend/app/api/analyze.py](../backend/app/api/analyze.py)
- `POST /api/denoise` in [backend/app/api/denoise.py](../backend/app/api/denoise.py)

### What Each Endpoint Does

#### `/api/compress`

This is the main pipeline. It:

1. Validates the uploaded file
2. Loads and preprocesses the audio
3. Runs DWT compression through [backend/app/core/dwt_processor.py](../backend/app/core/dwt_processor.py)
4. Computes metrics and visualization data
5. Optionally asks Claude for a short explanation
6. Returns compressed audio and everything the frontend needs to render the result view

#### `/api/optimize`

This endpoint is the AI-assisted tuning flow. It:

1. Loads the audio
2. Extracts features like ZCR, RMS, spectral centroid, rolloff, and bandwidth
3. Builds a small candidate set of compression settings
4. Runs compression for each candidate
5. Scores the results and returns the best one

#### `/api/analyze`

This endpoint is lighter weight. It returns:

- Duration
- Sample rate
- Number of samples
- Speech characteristic label
- Audio features
- Spectrogram data
- A recommended parameter set

This is useful when the user wants to inspect the audio before compressing.

#### `/api/denoise`

This endpoint applies wavelet denoising using soft thresholding. It can be used alone or before compression.

### DSP Core

The main compression logic lives in [backend/app/core/dwt_processor.py](../backend/app/core/dwt_processor.py).

The pipeline is:

1. Normalize and preprocess the signal
2. Compute wavelet decomposition with `pywt.wavedec`
3. Threshold the detail coefficients
4. Reconstruct with `pywt.waverec`
5. Trim or pad to original length
6. Compute metrics

### Supported Wavelets

The app supports:

- `db4`
- `db6`
- `haar`
- `sym4`
- `coif5`

These were chosen because they are common, explainable, and useful for speech signals.

### Metrics

The backend computes:

- Compression Ratio: total coefficients divided by retained nonzero coefficients
- MSE: mean squared error between original and reconstructed audio
- SNR: signal-to-noise ratio in decibels
- Retained and total coefficients
- Original and compressed size estimates
- Size reduction percentage

These metrics help judge the tradeoff between compression and quality.

### Audio Preprocessing

The preprocessing helpers live in [backend/app/utils/audio_utils.py](../backend/app/utils/audio_utils.py).

What happens there:

1. Read bytes with `soundfile`
2. Convert stereo to mono by averaging channels
3. Resample to 16 kHz if needed
4. Normalize the waveform
5. Reject audio shorter than 0.1 seconds

This matters because DWT compression behaves better when the input is consistent.

### AI Report

If `ANTHROPIC_API_KEY` is set, the backend sends compression results to Claude and returns a short plain-English explanation.

If the key is missing, the system skips the report gracefully and returns `null`.

This is a good interview point: the AI layer is optional and non-blocking.

## 5. Frontend Architecture

### Main Page

The whole UI is assembled in [frontend/src/app/page.tsx](../frontend/src/app/page.tsx).

It has these sections:

- Header
- Upload area
- Recording button
- Parameter panel
- Action buttons
- Metrics section
- Audio comparison section
- Visualization tabs
- AI report card
- Auto-optimizer results table

### State Management

The main client-side state lives in [frontend/src/hooks/useCompression.ts](../frontend/src/hooks/useCompression.ts).

This hook stores:

- Selected file
- Wavelet
- Level
- Threshold
- Denoise toggle
- Current status
- Error message
- Compression result
- Optimize result
- Active visualization tab

It also exposes the actions:

- `setFile`
- `setParams`
- `compress`
- `optimize`
- `reset`

This keeps the page component clean and avoids prop-drilling.

### Recording Logic

Microphone capture is handled by [frontend/src/hooks/useAudioRecorder.ts](../frontend/src/hooks/useAudioRecorder.ts).

It uses:

- `navigator.mediaDevices.getUserMedia`
- `MediaRecorder`

The recording is converted to a WAV file before upload so it matches the backend contract.

### API Client

The frontend API wrapper is [frontend/src/lib/api.ts](../frontend/src/lib/api.ts).

It provides:

- `compressAudio`
- `autoOptimize`
- `analyzeAudio`
- `denoiseAudio`
- `b64ToBlob`
- `downloadB64Audio`
- `formatApiError`

The client uses `axios` and `FormData` for all requests.

### UI Component Roles

The UI is broken into small reusable components:

- [UploadZone.tsx](../frontend/src/components/controls/UploadZone.tsx) - drag-and-drop file upload
- [RecordButton.tsx](../frontend/src/components/controls/RecordButton.tsx) - microphone recording
- [ParameterPanel.tsx](../frontend/src/components/controls/ParameterPanel.tsx) - wavelet and threshold controls
- [MetricsPanel.tsx](../frontend/src/components/dashboard/MetricsPanel.tsx) - metric cards
- [AudioPlayer.tsx](../frontend/src/components/dashboard/AudioPlayer.tsx) - waveform playback and download
- [Waveform.tsx](../frontend/src/components/visualizer/Waveform.tsx) - waveform comparison chart
- [Spectrogram.tsx](../frontend/src/components/visualizer/Spectrogram.tsx) - heatmap spectrogram comparison
- [CoefficientChart.tsx](../frontend/src/components/visualizer/CoefficientChart.tsx) - coefficient energy distribution
- [Button.tsx](../frontend/src/components/ui/Button.tsx), [Card.tsx](../frontend/src/components/ui/Card.tsx), [Badge.tsx](../frontend/src/components/ui/Badge.tsx), [Slider.tsx](../frontend/src/components/ui/Slider.tsx) - shared UI primitives

This structure is ideal for interviews because it shows separation of concerns.

## 6. Data Flow From Upload to Result

### Compression Flow

1. User uploads or records a WAV file
2. Frontend stores it in `useCompression`
3. User clicks Compress Now
4. Frontend optionally sends the file through denoise first
5. Frontend calls `/api/compress`
6. Backend preprocesses audio and runs DWT compression
7. Backend returns metrics, audio, and visualization data
8. Frontend updates the dashboard sections and charts

### Auto-Optimize Flow

1. User clicks Auto Optimize
2. Frontend calls `/api/optimize`
3. Backend extracts audio features
4. Backend evaluates candidate parameter sets
5. Backend returns the best configuration and reasoning
6. Frontend applies the recommended parameters automatically
7. User can then compress with those settings

### Analyze Flow

1. User sends a file to `/api/analyze`
2. Backend returns a quick profile of the audio
3. Frontend could use this to preview the audio characteristics before compression

## 7. Why The App Uses Base64 Audio

The backend returns WAV audio as base64 strings.

Reasons:

- Easy to ship over JSON
- No separate file hosting or signed URLs needed
- Simple to convert into Blob URLs on the frontend
- Works well for both playback and download

Tradeoff:

- Base64 is larger than raw binary, so it is not the most efficient format for large-scale production streaming

## 8. Visualization Strategy

### Waveform Comparison

The waveform chart uses Recharts and shows original vs compressed amplitude values.

Why this is useful:

- It gives a quick visual sense of whether compression preserved the overall shape

### Spectrogram Comparison

The spectrogram is computed on the backend and displayed as a heatmap on the frontend.

Why this matters:

- Speech quality is not just about waveform shape
- Spectrograms show how frequency energy changes over time
- They help explain whether compression preserved speech structure

### Coefficient Energy Chart

The coefficient chart shows how energy is distributed across approximation and detail bands.

Why this matters:

- It helps explain where the signal’s information lives
- It is a good interview answer for explaining DWT behavior

## 9. Design System

The UI intentionally uses a dark glassmorphism theme:

- Near-black background
- Violet accent color
- Soft glass cards
- Rounded controls
- Subtle borders and blur

This makes the app feel modern and also keeps the technical visualizations readable.

## 10. Deployment Architecture

### Backend

The backend is ready for Render.

Relevant files:

- [render.yaml](../render.yaml)
- [backend/Dockerfile](../backend/Dockerfile)

### Frontend

The frontend is ready for Vercel.

Relevant files:

- [frontend/vercel.json](../frontend/vercel.json)
- [frontend/package.json](../frontend/package.json)

### Environment Variables

Backend:

- `ANTHROPIC_API_KEY`
- `ENVIRONMENT`
- `MAX_FILE_SIZE_MB`

Frontend:

- `NEXT_PUBLIC_API_URL`

### Deployment Rule

The frontend must point to the public backend URL, otherwise browser requests will fail.

## 11. How To Explain WavePress In An Interview

### One-Sentence Pitch

WavePress is a full-stack AI-powered speech compression app that uses DWT to compress WAV files, computes quality metrics, and adds AI-assisted parameter optimization and natural-language reporting.

### 60-Second Explanation

I built a FastAPI backend that preprocesses speech audio, runs wavelet decomposition with PyWavelets, thresholds the detail coefficients, reconstructs the signal, and computes metrics like compression ratio, MSE, and SNR. The frontend is a Next.js 14 app that lets the user upload or record audio, tweak wavelet settings, and view results through waveform, spectrogram, and coefficient visualizations. I also added an auto-optimizer that uses librosa features to choose better parameter candidates and an optional Claude report that explains the result in plain English. The architecture is split cleanly so DSP logic stays in Python and the user experience stays in React.

### If Asked Why DWT

- DWT is well suited for speech because it captures both time and frequency information
- It enables multi-resolution analysis, which is useful for compressing audio while preserving intelligibility
- Compared to naïve reduction, it gives a more principled way to remove less important coefficients

### If Asked Why These Metrics

- Compression Ratio shows how much coefficient reduction was achieved
- MSE measures reconstruction error numerically
- SNR measures perceived quality relative to noise
- Size reduction makes the result understandable to non-technical users

### If Asked About The Auto Optimizer

- It is not brute force over all possible combinations
- It uses audio features such as ZCR and spectral centroid to narrow candidates
- It then scores the candidates using SNR with a compression penalty
- That makes the output explainable and efficient

### If Asked About The AI Report

- The report is optional and only runs if an API key is configured
- It does not affect the DSP pipeline
- It is meant to translate the technical result into plain language for the user

### If Asked About Scalability

Possible improvements would be:

- Store uploaded files in object storage instead of sending large base64 payloads
- Stream audio for larger files
- Add background jobs for heavy processing
- Cache results for repeated analysis
- Add authentication and user history

## 12. Interview Q&A Cheat Sheet

### Q: What problem does WavePress solve?

A: It makes speech compression accessible through a web UI so a user does not need DSP knowledge or MATLAB to test DWT-based compression.

### Q: Why split the app into backend and frontend?

A: The backend handles scientific audio processing, while the frontend handles interaction and visualization. That separation keeps the codebase cleaner and easier to scale.

### Q: What is the most important technical part of the project?

A: The DWT compression pipeline in [backend/app/core/dwt_processor.py](../backend/app/core/dwt_processor.py).

### Q: How do you know the compression is good?

A: I compare CR, MSE, and SNR, and I also show waveforms and spectrograms so the result is both numeric and visual.

### Q: Why did you include auto-optimize?

A: It demonstrates adaptive parameter selection using signal features, which is more useful than hardcoding one configuration for every file.

### Q: Why do you use base64 audio?

A: It keeps the API simple because the frontend can render and download audio directly from the JSON response.

## 13. Important Limitations To Mention Honestly

- The app is designed for `.wav` files, not arbitrary codecs
- Base64 responses are simple but not ideal for very large audio files
- The current AI optimizer is heuristic-based, not a trained ML model
- The Claude report is optional and depends on an external API key

Being clear about these limitations is a strong interview move.

## 14. Recommended File Tour For A Reviewer

If someone wants to inspect the code quickly, start here:

1. [backend/app/main.py](../backend/app/main.py)
2. [backend/app/core/dwt_processor.py](../backend/app/core/dwt_processor.py)
3. [backend/app/api/compress.py](../backend/app/api/compress.py)
4. [frontend/src/app/page.tsx](../frontend/src/app/page.tsx)
5. [frontend/src/hooks/useCompression.ts](../frontend/src/hooks/useCompression.ts)
6. [frontend/src/lib/api.ts](../frontend/src/lib/api.ts)

## 15. Final Summary

WavePress is a strong portfolio project because it combines:

- DSP fundamentals
- Practical backend engineering
- Modern frontend architecture
- Data visualization
- Optional AI explanation
- Deployment-ready structure

If you can explain the preprocessing, the DWT thresholding pipeline, the metrics, the optimizer, and the frontend state flow, you can speak confidently about the whole system in an interview.
