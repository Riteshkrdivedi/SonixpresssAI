import numpy as np
import pywt

from app.core.metrics import build_metrics

SUPPORTED_WAVELETS = ["db4", "db6", "haar", "sym4", "coif5"]


def _trim_or_pad(signal: np.ndarray, target_len: int) -> np.ndarray:
    if len(signal) == target_len:
        return signal
    if len(signal) > target_len:
        return signal[:target_len]

    padded = np.zeros(target_len, dtype=np.float32)
    padded[: len(signal)] = signal
    return padded


def compute_coefficient_energies(coeffs: list[np.ndarray]) -> dict[str, float]:
    energies = [float(np.sum(np.square(c))) for c in coeffs]
    total_energy = float(sum(energies)) or 1.0

    result: dict[str, float] = {"approximation": round(energies[0] / total_energy, 4)}

    detail_count = len(coeffs) - 1
    for idx, energy in enumerate(energies[1:], start=1):
        level_name = f"detail_L{detail_count - idx + 1}"
        result[level_name] = round(energy / total_energy, 4)

    return result


def compress_signal(
    signal: np.ndarray,
    sample_rate: int,
    wavelet: str = "db4",
    level: int = 4,
    threshold: float | None = 0.05,
) -> dict:
    if wavelet not in SUPPORTED_WAVELETS:
        raise ValueError(
            f"Invalid wavelet '{wavelet}'. Supported wavelets: {', '.join(SUPPORTED_WAVELETS)}"
        )

    if level < 1 or level > 5:
        raise ValueError("Level must be between 1 and 5.")

    coeffs = pywt.wavedec(signal, wavelet, level=level)
    all_coeffs = np.concatenate([c.ravel() for c in coeffs])

    if threshold is None:
        threshold = float(0.04 * np.max(np.abs(all_coeffs)))

    thresholded_coeffs = [coeffs[0]]
    for detail in coeffs[1:]:
        thresholded_coeffs.append(pywt.threshold(detail, threshold, mode="hard"))

    reconstructed = pywt.waverec(thresholded_coeffs, wavelet)
    reconstructed = _trim_or_pad(reconstructed.astype(np.float32), len(signal))

    retained_coefficients = int(sum(np.count_nonzero(c) for c in thresholded_coeffs))
    total_coefficients = int(sum(c.size for c in coeffs))

    metrics = build_metrics(signal, reconstructed, retained_coefficients, total_coefficients)
    coeff_energies = compute_coefficient_energies(coeffs)

    return {
        "reconstructed": reconstructed,
        "sample_rate": sample_rate,
        "metrics": metrics,
        "config": {
            "wavelet": wavelet,
            "level": level,
            "threshold": round(float(threshold), 4),
            "sample_rate": sample_rate,
        },
        "coefficient_energies": coeff_energies,
    }
