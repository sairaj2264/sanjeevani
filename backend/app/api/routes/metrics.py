from fastapi import APIRouter

from app.contracts.metric_import import MetricImportRequest, MetricImportResponse
from app.services.metric_parser import parse_metric_import

router = APIRouter(prefix="/metrics", tags=["metrics"])


@router.post(
    "/parse",
    response_model=MetricImportResponse,
    response_model_exclude_none=True,
    summary="Parse a body-composition JSON payload",
)
def parse_metrics(payload: MetricImportRequest) -> MetricImportResponse:
    """Return only profile and measurement fields; metadata is ignored."""
    return MetricImportResponse.model_validate(parse_metric_import(payload))
