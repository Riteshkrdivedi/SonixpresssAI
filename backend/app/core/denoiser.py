import numpy as np
import pywt


def wavelet_denoise(signal: np.ndarray, wavelet: str = "db4", level: int = 4) -> np.ndarray:
    coeffs = pywt.wavedec(signal, wavelet, level=level)

    detail_coeff = coeffs[-1]
    sigma = np.median(np.abs(detail_coeff)) / 0.6745 if detail_coeff.size else 0.0
    threshold = float(sigma * np.sqrt(2 * np.log(len(signal))))

    denoised_coeffs = [coeffs[0]]
    for detail in coeffs[1:]:
        denoised_coeffs.append(pywt.threshold(detail, threshold, mode="soft"))

    denoised = pywt.waverec(denoised_coeffs, wavelet)

    if len(denoised) > len(signal):
        denoised = denoised[: len(signal)]
    elif len(denoised) < len(signal):
        pad = np.zeros(len(signal), dtype=np.float32)
        pad[: len(denoised)] = denoised
        denoised = pad

    return denoised.astype(np.float32)
