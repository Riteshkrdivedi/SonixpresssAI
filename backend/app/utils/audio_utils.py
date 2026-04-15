import io

import librosa
import numpy as np
import soundfile as sf

TARGET_SAMPLE_RATE = 16000


def load_audio_from_bytes(file_bytes: bytes) -> tuple[np.ndarray, int]:
    audio, sample_rate = sf.read(io.BytesIO(file_bytes), dtype="float32")

    if audio.ndim == 2:
        audio = np.mean(audio, axis=1)

    if sample_rate != TARGET_SAMPLE_RATE:
        audio = librosa.resample(audio, orig_sr=sample_rate, target_sr=TARGET_SAMPLE_RATE)
        sample_rate = TARGET_SAMPLE_RATE

    max_abs = float(np.max(np.abs(audio))) if audio.size else 0.0
    if max_abs > 0:
        audio = audio / max_abs

    audio = audio.astype(np.float32)

    if len(audio) < int(0.1 * sample_rate):
        raise ValueError("Audio too short. Minimum length is 0.1 seconds.")

    return audio, sample_rate


def downsample_waveform(signal: np.ndarray, max_points: int = 1000) -> list[float]:
    if len(signal) <= max_points:
        return signal.astype(float).tolist()
    indices = np.linspace(0, len(signal) - 1, max_points).astype(int)
    return signal[indices].astype(float).tolist()


def compute_audio_features(signal: np.ndarray, sample_rate: int) -> dict[str, float]:
    zcr = float(np.mean(librosa.feature.zero_crossing_rate(y=signal)))
    rms = float(np.mean(librosa.feature.rms(y=signal)))

    spectral_centroid = float(
        np.mean(librosa.feature.spectral_centroid(y=signal, sr=sample_rate))
    )
    spectral_rolloff = float(
        np.mean(librosa.feature.spectral_rolloff(y=signal, sr=sample_rate))
    )
    spectral_bandwidth = float(
        np.mean(librosa.feature.spectral_bandwidth(y=signal, sr=sample_rate))
    )

    return {
        "zcr": zcr,
        "rms": rms,
        "spectral_centroid": spectral_centroid,
        "spectral_rolloff": spectral_rolloff,
        "spectral_bandwidth": spectral_bandwidth,
    }


def classify_speech_characteristics(features: dict[str, float]) -> str:
    zcr = features["zcr"]
    centroid = features["spectral_centroid"]

    if zcr > 0.15:
        return "noisy"
    if centroid < 1500:
        return "smooth"
    if centroid > 3000:
        return "bright"
    return "balanced"


def compute_spectrogram(
    signal: np.ndarray,
    sample_rate: int,
    n_mels: int = 64,
    max_time_bins: int = 140,
) -> dict[str, list]:
    mel = librosa.feature.melspectrogram(y=signal, sr=sample_rate, n_mels=n_mels)
    mel_db = librosa.power_to_db(mel, ref=np.max)

    if mel_db.shape[1] > max_time_bins:
        indices = np.linspace(0, mel_db.shape[1] - 1, max_time_bins).astype(int)
        mel_db = mel_db[:, indices]

    times = librosa.frames_to_time(np.arange(mel_db.shape[1]), sr=sample_rate).tolist()
    frequencies = librosa.mel_frequencies(n_mels=mel_db.shape[0], fmax=sample_rate / 2).tolist()

    return {
        "data": mel_db.astype(float).tolist(),
        "times": [float(v) for v in times],
        "frequencies": [float(v) for v in frequencies],
    }
