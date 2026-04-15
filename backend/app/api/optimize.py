from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.optimizer import optimize_compression
from app.utils.audio_utils import load_audio_from_bytes
from app.utils.file_utils import audio_array_to_wav_b64

router = APIRouter()


@router.post("/optimize")
async def optimize(file: UploadFile = File(...)):
    try:
        if not file.filename or not file.filename.lower().endswith(".wav"):
            raise HTTPException(status_code=400, detail="Please upload a valid .wav file")

        file_bytes = await file.read()
        signal, sample_rate = load_audio_from_bytes(file_bytes)
        optimized = optimize_compression(signal, sample_rate)

        best_result = optimized["best_result"]

        return {
            "best_config": optimized["best_config"],
            "metrics": best_result["metrics"],
            "audio": {
                "original_b64": audio_array_to_wav_b64(signal, sample_rate),
                "compressed_b64": audio_array_to_wav_b64(
                    best_result["reconstructed"],
                    sample_rate,
                ),
            },
            "all_results": optimized["all_results"],
            "audio_features": optimized["audio_features"],
            "ai_reasoning": optimized["ai_reasoning"],
        }

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Optimization failed: {exc}") from exc
