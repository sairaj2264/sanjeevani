from app.contracts.metric_import import MetricImportRequest
from app.models.metric import MetricFields, ParsedMetricPayload
from app.models.user import UserProfileFields


def parse_metric_import(payload: MetricImportRequest) -> ParsedMetricPayload:
    """Flatten the supplied JSON into fields matching users and metrics."""
    personal_info = payload.personal_info
    height = personal_info.height

    user_fields: UserProfileFields = {}
    if personal_info.age is not None:
        user_fields["age"] = personal_info.age
    if personal_info.gender is not None:
        user_fields["gender"] = personal_info.gender
    if height is not None and height.feet is not None:
        user_fields["height_feet"] = height.feet
    if height is not None and height.inches is not None:
        user_fields["height_inches"] = height.inches

    metrics: MetricFields = {}
    body = payload.body_composition
    for field_name in (
        "body_weight",
        "bmi",
        "body_fat",
        "muscle_rate",
        "body_water",
        "bone_mass",
        "bmr",
        "visceral_fat",
        "subcutaneous_fat",
        "protein_mass",
        "muscle_mass",
        "weight_without_fat",
        "skeletal_muscle_mass",
        "ideal_body_weight",
        "water_weight",
        "fat_mass",
    ):
        measurement = getattr(body, field_name)
        if measurement is not None:
            metrics[field_name] = measurement.value

    if body.metabolic_age is not None:
        metrics["metabolic_age"] = body.metabolic_age.value

    if body.obesity_level is not None:
        metrics["obesity_level"] = body.obesity_level
    if body.obesity_grade is not None:
        metrics["obesity_grade"] = body.obesity_grade
    if body.body_score is not None:
        metrics["body_score"] = body.body_score

    return {"user": user_fields, "metrics": metrics}
