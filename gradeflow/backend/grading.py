"""Letter grade, GPA, and pass/fail from marks and configurable scale."""

DEFAULT_GRADING_SCALE = [
    {"min_percent": 90, "letter": "A", "gpa": 4.0},
    {"min_percent": 80, "letter": "B", "gpa": 3.0},
    {"min_percent": 70, "letter": "C", "gpa": 2.0},
    {"min_percent": 60, "letter": "D", "gpa": 1.0},
    {"min_percent": 0, "letter": "F", "gpa": 0.0},
]

DEFAULT_PASS_THRESHOLD_PERCENT = 60


def percentage(marks: float, total: float) -> float:
    if total <= 0:
        return 0.0
    return (float(marks) / float(total)) * 100.0


def grade_from_percentage(
    pct: float,
    grading_scale=None,
    pass_threshold_percent: float = DEFAULT_PASS_THRESHOLD_PERCENT,
):
    """
    Returns (letter, gpa, status) using highest matching tier min_percent.
    Status is Fail if letter is F or pct < pass_threshold (for custom scales).
    """
    scale = grading_scale if grading_scale else DEFAULT_GRADING_SCALE
    sorted_tiers = sorted(scale, key=lambda t: t["min_percent"], reverse=True)
    letter, gpa = "F", 0.0
    for tier in sorted_tiers:
        if pct >= tier["min_percent"]:
            letter = tier["letter"]
            gpa = float(tier["gpa"])
            break
    if letter == "F" or pct < pass_threshold_percent:
        status = "Fail"
    else:
        status = "Pass"
    return letter, gpa, status


def calculate_grade(marks, total, settings=None):
    """Public API: marks, total -> (letter, gpa, status, pct)."""
    s = settings or {}
    scale = s.get("grading_scale") or DEFAULT_GRADING_SCALE
    threshold = float(s.get("pass_threshold_percent", DEFAULT_PASS_THRESHOLD_PERCENT))
    pct = percentage(marks, total)
    letter, gpa, status = grade_from_percentage(pct, scale, threshold)
    return letter, gpa, status, round(pct, 2)


def normalize_settings(settings: dict) -> dict:
    """Ensure settings dict has grading_scale and pass_threshold_percent."""
    out = dict(settings) if settings else {}
    if not out.get("grading_scale"):
        out["grading_scale"] = list(DEFAULT_GRADING_SCALE)
    if "pass_threshold_percent" not in out:
        out["pass_threshold_percent"] = DEFAULT_PASS_THRESHOLD_PERCENT
    return out
