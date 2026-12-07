from pydantic import BaseModel, ConfigDict, Field


class InputModel(BaseModel):
    model_config = ConfigDict(extra="ignore")


class HeightInput(InputModel):
    feet: int | None = Field(default=None, ge=0, le=10)
    inches: int | None = Field(default=None, ge=0, le=11)


class PersonalInfoInput(InputModel):
    age: int | None = Field(default=None, ge=0, le=130)
    gender: str | None = None
    height: HeightInput | None = None


class MeasurementValue(InputModel):
    value: float = Field(ge=0)


class PercentageValue(MeasurementValue):
    value: float = Field(ge=0, le=100)


class IntegerMeasurementValue(InputModel):
    value: int = Field(ge=0)


class BodyCompositionInput(InputModel):
    body_weight: MeasurementValue | None = None
    bmi: MeasurementValue | None = None
    body_fat: PercentageValue | None = None
    muscle_rate: PercentageValue | None = None
    body_water: PercentageValue | None = None
    bone_mass: MeasurementValue | None = None
    bmr: MeasurementValue | None = None
    metabolic_age: IntegerMeasurementValue | None = None
    visceral_fat: PercentageValue | None = None
    subcutaneous_fat: PercentageValue | None = None
    protein_mass: MeasurementValue | None = None
    muscle_mass: MeasurementValue | None = None
    weight_without_fat: MeasurementValue | None = None
    obesity_level: str | None = None
    skeletal_muscle_mass: MeasurementValue | None = None
    ideal_body_weight: MeasurementValue | None = None
    water_weight: MeasurementValue | None = None
    obesity_grade: str | None = None
    fat_mass: MeasurementValue | None = None
    body_score: float | None = Field(default=None, ge=0)


class MetricImportRequest(InputModel):
    personal_info: PersonalInfoInput
    body_composition: BodyCompositionInput


class ParsedUserFields(BaseModel):
    age: int | None = None
    gender: str | None = None
    height_feet: int | None = None
    height_inches: int | None = None


class ParsedMetricFields(BaseModel):
    body_weight: float | None = None
    bmi: float | None = None
    body_fat: float | None = None
    muscle_rate: float | None = None
    body_water: float | None = None
    bone_mass: float | None = None
    bmr: float | None = None
    metabolic_age: int | None = None
    visceral_fat: float | None = None
    subcutaneous_fat: float | None = None
    protein_mass: float | None = None
    muscle_mass: float | None = None
    weight_without_fat: float | None = None
    obesity_level: str | None = None
    skeletal_muscle_mass: float | None = None
    ideal_body_weight: float | None = None
    water_weight: float | None = None
    obesity_grade: str | None = None
    fat_mass: float | None = None
    body_score: float | None = None


class MetricImportResponse(BaseModel):
    user: ParsedUserFields
    metrics: ParsedMetricFields
