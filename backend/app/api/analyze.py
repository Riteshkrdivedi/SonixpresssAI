import librosa

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.optimizer import recommend_config
from app.utils.audio_utils import (
    classify_speech_characteristics,
    compute_audio_features,
    compute_spectrogram,
    load_audio_from_bytes,
)

router = APIRouter()


@router.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    try:
        if not file.filename or not file.filename.lower().endswith(".wav"):
            raise HTTPException(status_code=400, detail="Please upload a valid .wav file")

        file_bytes = await file.read()
        signal, sample_rate = load_audio_from_bytes(file_bytes)

        features = compute_audio_features(signal, sample_rate)
        recommendation = recommend_config(features)

        return {
            "duration_seconds": round(float(librosa.get_duration(y=signal, sr=sample_rate)), 3),
            "sample_rate": sample_rate,
            "num_samples": len(signal),
            "speech_characteristics": classify_speech_characteristics(features),
            "features": {k: round(float(v), 5) for k, v in features.items()},
            "spectrogram": compute_spectrogram(signal, sample_rate),
            "recommendation": recommendation,
        }

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Analyze failed: {exc}") from exc
