from typing import NotRequired, TypedDict

from app.models.user import UserProfileFields


class MetricFields(TypedDict):
    body_weight: NotRequired[float]
    bmi: NotRequired[float]
    body_fat: NotRequired[float]
    muscle_rate: NotRequired[float]
    body_water: NotRequired[float]
    bone_mass: NotRequired[float]
    bmr: NotRequired[float]
    metabolic_age: NotRequired[int]
    visceral_fat: NotRequired[float]
    subcutaneous_fat: NotRequired[float]
    protein_mass: NotRequired[float]
    muscle_mass: NotRequired[float]
    weight_without_fat: NotRequired[float]
    obesity_level: NotRequired[str]
    skeletal_muscle_mass: NotRequired[float]
    ideal_body_weight: NotRequired[float]
    water_weight: NotRequired[float]
    obesity_grade: NotRequired[str]
    fat_mass: NotRequired[float]
    body_score: NotRequired[float]


class ParsedMetricPayload(TypedDict):
    user: UserProfileFields
    metrics: MetricFields
