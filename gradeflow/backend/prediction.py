"""Heuristic next-term mark prediction from historical grade_records."""

from __future__ import annotations

from datetime import datetime

import numpy as np


def _parse_date(d: str) -> datetime:
    if not d:
        return datetime.min
    try:
        return datetime.fromisoformat(d.replace("Z", "+00:00"))
    except ValueError:
        return datetime.min


def predict_next_mark(records: list[dict]) -> dict:
    """
    records: list of {marks, total, date} for one subject, same student.
    Returns {predicted_marks, predicted_total, confidence, narrative}.
    """
    if not records:
        return {
            "predicted_marks": None,
            "predicted_total": 100,
            "confidence": 0.0,
            "narrative": "No history yet for this subject. Add at least one grade to see a projection.",
        }

    pts = []
    for i, r in enumerate(sorted(records, key=lambda x: _parse_date(x.get("date", "")))):
        total = float(r.get("total") or 100) or 100.0
        m = float(r.get("marks") or 0)
        pct = (m / total) * 100.0 if total else 0.0
        pts.append((float(i), pct))

    xs = np.array([p[0] for p in pts])
    ys = np.array([p[1] for p in pts])
    next_x = float(len(pts))

    if len(pts) == 1:
        pred_pct = float(ys[0])
        confidence = 0.35
        narrative = "Based on a single data point, the projection mirrors your latest percentage."
    else:
        coeffs = np.polyfit(xs, ys, 1)
        pred_pct = float(np.polyval(coeffs, next_x))
        pred_pct = max(0.0, min(100.0, pred_pct))
        residuals = ys - np.polyval(coeffs, xs)
        spread = float(np.std(residuals)) if len(residuals) > 1 else 15.0
        confidence = max(0.2, min(0.95, 1.0 - min(spread / 40.0, 0.8)))
        narrative = (
            "Trend line over past entries suggests this level next term, "
            "assuming similar effort and assessment difficulty."
        )

    default_total = float(records[-1].get("total") or 100) or 100.0
    predicted_marks = round((pred_pct / 100.0) * default_total, 1)

    return {
        "predicted_marks": predicted_marks,
        "predicted_total": default_total,
        "predicted_percent": round(pred_pct, 1),
        "confidence": round(confidence, 2),
        "narrative": narrative,
    }
