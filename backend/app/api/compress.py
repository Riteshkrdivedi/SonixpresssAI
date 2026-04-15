import os

from anthropic import Anthropic
from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.core.dwt_processor import SUPPORTED_WAVELETS, compress_signal
from app.utils.audio_utils import compute_spectrogram, downsample_waveform, load_audio_from_bytes
from app.utils.file_utils import audio_array_to_wav_b64

router = APIRouter()


def _validate_upload(file: UploadFile, file_bytes: bytes) -> None:
    if not file.filename or not file.filename.lower().endswith(".wav"):
        raise HTTPException(status_code=400, detail="Please upload a valid .wav file")

    max_size_mb = int(os.getenv("MAX_FILE_SIZE_MB", "10"))
    if len(file_bytes) > max_size_mb * 1024 * 1024:
        raise HTTPException(status_code=413, detail=f"File exceeds {max_size_mb}MB limit")


def _generate_ai_report(payload: dict) -> str | None:
    api_key = os.getenv("ANTHROPIC_API_KEY", "").strip()
    if not api_key:
        return None

    client = Anthropic(api_key=api_key)

    system_prompt = (
        "You are a digital signal processing assistant. Given compression metrics for a "
        "speech audio file, write a 3-sentence plain-English explanation suitable for "
        "a non-technical user. Mention: what the compression ratio means in practical terms, "
        "whether the quality is good based on SNR, and one recommendation."
    )

    user_message = (
        "Compression results:\n"
        f"- Wavelet: {payload['config']['wavelet']}, "
        f"Level: {payload['config']['level']}, "
        f"Threshold: {payload['config']['threshold']}\n"
        f"- Compression Ratio: {payload['metrics']['compression_ratio']}\n"
        f"- MSE: {payload['metrics']['mse']}\n"
        f"- SNR: {payload['metrics']['snr']} dB\n"
        f"- Size reduced by: {payload['metrics']['size_reduction_percent']}%"
    )

    try:
        response = client.messages.create(
            model="claude-sonnet-4-20250514",
            max_tokens=200,
            system=system_prompt,
            messages=[{"role": "user", "content": user_message}],
        )
        return response.content[0].text.strip() if response.content else None
    except Exception:
        return None


@router.post("/compress")
async def compress(
    file: UploadFile = File(...),
    wavelet: str = Form("db4"),
    level: int = Form(4),
    threshold: float = Form(0.05),
):
    try:
        file_bytes = await file.read()
        _validate_upload(file, file_bytes)

        if wavelet not in SUPPORTED_WAVELETS:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid wavelet. Use one of: {', '.join(SUPPORTED_WAVELETS)}",
            )

        if level < 1 or level > 5:
            raise HTTPException(status_code=400, detail="Level must be between 1 and 5")

        signal, sample_rate = load_audio_from_bytes(file_bytes)
        compressed = compress_signal(signal, sample_rate, wavelet, level, threshold)

        response = {
            "metrics": compressed["metrics"],
            "config": compressed["config"],
            "audio": {
                "original_b64": audio_array_to_wav_b64(signal, sample_rate),
                "compressed_b64": audio_array_to_wav_b64(
                    compressed["reconstructed"],
                    sample_rate,
                ),
            },
            "visualization": {
                "original_waveform": downsample_waveform(signal),
                "compressed_waveform": downsample_waveform(compressed["reconstructed"]),
                "original_spectrogram": compute_spectrogram(signal, sample_rate),
                "compressed_spectrogram": compute_spectrogram(
                    compressed["reconstructed"],
                    sample_rate,
                ),
                "coefficient_energies": compressed["coefficient_energies"],
            },
            "ai_report": None,
        }

        response["ai_report"] = _generate_ai_report(response)
        return response

    except HTTPException:
        raise
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Compression failed: {exc}") from exc
