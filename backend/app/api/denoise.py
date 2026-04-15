from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.core.denoiser import wavelet_denoise
from app.utils.audio_utils import downsample_waveform, load_audio_from_bytes
from app.utils.file_utils import audio_array_to_wav_b64

router = APIRouter()


@router.post("/denoise")
async def denoise(
    file: UploadFile = File(...),
    wavelet: str = Form("db4"),
    level: int = Form(4),
):
    try:
        if not file.filename or not file.filename.lower().endswith(".wav"):
            raise HTTPException(status_code=400, detail="Please upload a valid .wav file")

        if level < 1 or level > 5:
            raise HTTPException(status_code=400, detail="Level must be between 1 and 5")

        file_bytes = await file.read()
        signal, sample_rate = load_audio_from_bytes(file_bytes)
        denoised = wavelet_denoise(signal, wavelet=wavelet, level=level)

        return {
            "audio": {
                "original_b64": audio_array_to_wav_b64(signal, sample_rate),
                "denoised_b64": audio_array_to_wav_b64(denoised, sample_rate),
            },
            "waveforms": {
                "original": downsample_waveform(signal),
                "denoised": downsample_waveform(denoised),
            },
        }

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Denoise failed: {exc}") from exc
