# WavePress

AI-powered speech compression using Discrete Wavelet Transform (DWT).

Upload a .wav file, choose wavelet parameters (or let AI pick), and get:

- Compressed audio
- Compression metrics (CR, MSE, SNR, size reduction)
- Waveform/spectrogram/coefficient visualizations
- Optional Claude-generated plain-English report

## Tech Stack

- Backend: FastAPI, PyWavelets, librosa, Anthropic SDK
- Frontend: Next.js 14, TypeScript, Tailwind CSS, WaveSurfer.js, Recharts

## Project Structure

- backend/: FastAPI app and DSP engine
- frontend/: Next.js app router UI

## Environment Setup

### Backend

1. Copy .env template:
   cp .env.example .env
2. Set values:
   - ANTHROPIC_API_KEY (optional, for AI report)
   - ENVIRONMENT=development
   - MAX_FILE_SIZE_MB=10

### Frontend

1. Copy env template:
   cp .env.local.example .env.local
2. Set value:
   - NEXT_PUBLIC_API_URL=http://localhost:8000

## Local Development

### Backend

1. cd backend
2. python -m venv .venv
3. .venv\Scripts\activate
4. pip install -r requirements.txt
5. uvicorn app.main:app --reload --port 8000

### Frontend

1. cd frontend
2. npm install
3. npm run dev
4. Open http://localhost:3000

## API Endpoints

- POST /api/compress
- POST /api/optimize
- POST /api/analyze
- POST /api/denoise

## Deployment

- Backend: Render
- Frontend: Vercel

Set NEXT_PUBLIC_API_URL in Vercel to your Render backend URL.
