import numpy as np


def calculate_mse(original: np.ndarray, reconstructed: np.ndarray) -> float:
    error = original - reconstructed
    return float(np.mean(error**2))


def calculate_snr(original: np.ndarray, reconstructed: np.ndarray) -> float:
    noise = original - reconstructed
    signal_power = float(np.sum(original**2))
    noise_power = float(np.sum(noise**2))

    if noise_power == 0:
        return 99.0
    return float(10 * np.log10(signal_power / noise_power))


def calculate_compression_ratio(total_coefficients: int, nonzero_coefficients: int) -> float:
    if nonzero_coefficients <= 0:
        return float(total_coefficients)
    return float(total_coefficients / nonzero_coefficients)


def estimate_wav_size_bytes(signal: np.ndarray) -> int:
    # 16-bit PCM estimate used for user-facing size comparisons.
    return int(len(signal) * 2)


def build_metrics(
    original: np.ndarray,
    reconstructed: np.ndarray,
    retained_coefficients: int,
    total_coefficients: int,
) -> dict[str, float | int]:
    original_size = estimate_wav_size_bytes(original)
    compressed_size = int(original_size * (retained_coefficients / max(total_coefficients, 1)))

    compression_ratio = calculate_compression_ratio(total_coefficients, retained_coefficients)
    mse = calculate_mse(original, reconstructed)
    snr = calculate_snr(original, reconstructed)

    reduction = 0.0
    if original_size > 0:
        reduction = ((original_size - compressed_size) / original_size) * 100

    return {
        "compression_ratio": round(compression_ratio, 2),
        "mse": round(mse, 8),
        "snr": round(snr, 2),
        "retained_coefficients": int(retained_coefficients),
        "total_coefficients": int(total_coefficients),
        "original_size_bytes": int(original_size),
        "compressed_size_bytes": int(max(0, compressed_size)),
        "size_reduction_percent": round(reduction, 2),
    }
