from dataclasses import dataclass
from typing import Any


METRIC_FIELDS = {
    "body_weight",
    "bmi",
    "body_fat",
    "muscle_rate",
    "body_water",
    "bone_mass",
    "bmr",
    "metabolic_age",
    "visceral_fat",
    "subcutaneous_fat",
    "protein_mass",
    "muscle_mass",
    "weight_without_fat",
    "obesity_level",
    "skeletal_muscle_mass",
    "ideal_body_weight",
    "water_weight",
    "obesity_grade",
    "fat_mass",
    "body_score",
}


@dataclass
class ParsedPayload:
    user: dict[str, Any]
    metrics: dict[str, Any]


def parse_metrics_payload(payload: dict[str, Any]) -> ParsedPayload:
    personal = payload.get("personal_info")
    composition = payload.get("body_composition")
    if not isinstance(personal, dict) or not isinstance(composition, dict):
        raise ValueError("JSON must contain personal_info and body_composition objects.")

    height = personal.get("height")
    user: dict[str, Any] = {}
    for key in ("age", "gender"):
        if personal.get(key) is not None:
            user[key] = personal[key]
    if isinstance(height, dict):
        if height.get("feet") is not None:
            user["height_feet"] = height["feet"]
        if height.get("inches") is not None:
            user["height_inches"] = height["inches"]

    metrics: dict[str, Any] = {}
    for key in METRIC_FIELDS:
        source = composition.get(key)
        if key in {"obesity_level", "obesity_grade"}:
            if isinstance(source, str):
                metrics[key] = source
            continue
        if isinstance(source, dict) and source.get("value") is not None:
            metrics[key] = source["value"]
        elif isinstance(source, (int, float)) and not isinstance(source, bool):
            metrics[key] = source

    if not metrics:
        raise ValueError("No supported body-composition values were found.")
    return ParsedPayload(user=user, metrics=metrics)
