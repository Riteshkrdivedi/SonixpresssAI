from __future__ import annotations

from typing import Any

from app.core.dwt_processor import compress_signal
from app.utils.audio_utils import classify_speech_characteristics, compute_audio_features


def recommend_config(features: dict[str, float]) -> dict[str, Any]:
    centroid = features["spectral_centroid"]
    zcr = features["zcr"]
    rms = features["rms"]

    candidate = {"wavelet": "sym4", "threshold": 0.04, "level": 4}

    if zcr > 0.15:
        candidate = {"wavelet": "db4", "threshold": 0.05, "level": 4}
    elif centroid < 1500:
        candidate = {"wavelet": "coif5", "threshold": 0.03, "level": 5}
    elif centroid > 3000:
        candidate = {"wavelet": "db6", "threshold": 0.05, "level": 4}

    if rms < 0.01:
        candidate["threshold"] = max(0.01, round(candidate["threshold"] - 0.02, 2))

    return candidate


def _score_result(cr: float, snr: float) -> float:
    return float(snr - max(0, (cr - 50) * 0.1))


def optimize_compression(signal, sample_rate: int) -> dict[str, Any]:
    features = compute_audio_features(signal, sample_rate)
    speech_type = classify_speech_characteristics(features)

    baseline = {"wavelet": "db4", "threshold": 0.05, "level": 4}
    recommended = recommend_config(features)

    candidates = [baseline, recommended]

    centroid = features["spectral_centroid"]
    if 1500 < centroid < 3000:
        candidates.append({"wavelet": "sym4", "threshold": 0.04, "level": 4})
    if centroid < 1500:
        candidates.append({"wavelet": "coif5", "threshold": 0.03, "level": 5})
    if centroid > 3000:
        candidates.append({"wavelet": "db6", "threshold": 0.05, "level": 4})

    unique = []
    seen = set()
    for candidate in candidates:
        key = (candidate["wavelet"], candidate["threshold"], candidate["level"])
        if key not in seen:
            unique.append(candidate)
            seen.add(key)

    all_results = []
    best_payload = None

    for candidate in unique:
        result = compress_signal(
            signal,
            sample_rate,
            wavelet=candidate["wavelet"],
            level=candidate["level"],
            threshold=candidate["threshold"],
        )

        cr = result["metrics"]["compression_ratio"]
        snr = result["metrics"]["snr"]
        score = round(_score_result(cr, snr), 4)

        row = {
            "wavelet": candidate["wavelet"],
            "threshold": candidate["threshold"],
            "level": candidate["level"],
            "cr": cr,
            "snr": snr,
            "score": score,
        }
        all_results.append(row)

        if best_payload is None or score > best_payload["score"]:
            best_payload = {"score": score, "result": result, "candidate": candidate}

    assert best_payload is not None

    best_config = best_payload["candidate"]
    best_result = best_payload["result"]

    reasoning = (
        f"Your audio appears {speech_type} (ZCR={features['zcr']:.3f}, "
        f"centroid={features['spectral_centroid']:.1f} Hz). "
        f"{best_config['wavelet']} at level {best_config['level']} with threshold "
        f"{best_config['threshold']:.2f} produced the best quality-size balance "
        f"(SNR {best_result['metrics']['snr']} dB, CR {best_result['metrics']['compression_ratio']}x)."
    )

    return {
        "best_config": best_config,
        "best_result": best_result,
        "all_results": sorted(all_results, key=lambda x: x["score"], reverse=True),
        "audio_features": {k: round(float(v), 5) for k, v in features.items()},
        "ai_reasoning": reasoning,
    }
