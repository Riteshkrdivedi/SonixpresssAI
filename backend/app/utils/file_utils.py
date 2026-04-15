import base64
import io

import numpy as np
import soundfile as sf


def audio_array_to_wav_bytes(signal: np.ndarray, sample_rate: int) -> bytes:
    buffer = io.BytesIO()
    sf.write(buffer, signal, sample_rate, format="WAV")
    return buffer.getvalue()


def audio_array_to_wav_b64(signal: np.ndarray, sample_rate: int) -> str:
    wav_bytes = audio_array_to_wav_bytes(signal, sample_rate)
    return base64.b64encode(wav_bytes).decode("utf-8")


def wav_bytes_to_b64(wav_bytes: bytes) -> str:
    return base64.b64encode(wav_bytes).decode("utf-8")


def b64_to_bytes(payload: str) -> bytes:
    return base64.b64decode(payload)
