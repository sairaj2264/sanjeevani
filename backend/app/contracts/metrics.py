from typing import Any

from pydantic import BaseModel


class ParsedMetricPayload(BaseModel):
    user: dict[str, Any]
    metrics: dict[str, Any]
