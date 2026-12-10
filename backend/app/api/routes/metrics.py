from typing import Any

from fastapi import APIRouter, HTTPException

from app.contracts.metrics import ParsedMetricPayload
from app.services.metrics_parser import parse_metrics_payload

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.post("/parse", response_model=ParsedMetricPayload)
def parse_metrics(payload: dict[str, Any]) -> ParsedMetricPayload:
    try:
        parsed = parse_metrics_payload(payload)
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    return ParsedMetricPayload(user=parsed.user, metrics=parsed.metrics)
