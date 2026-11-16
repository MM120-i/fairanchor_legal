from typing import Literal

from pydantic import BaseModel, ConfigDict

Scenario = Literal[
    "success",
    "retry_then_success",
    "unavailable",
    "rejected",
    "timeout_after_save",
    "timeout_before_save",
]


class DemoSubmission(BaseModel):
    # No free-text or contact fields: this API cannot accept real client inquiries.
    model_config = ConfigDict(extra="forbid")

    fixture_id: Literal["traffic-demo"] = "traffic-demo"
    scenario: Scenario = "success"


class Receipt(BaseModel):
    reference: str
    receipt_status: Literal["saved"] = "saved"
    delivery_status: str
    message: str = "Fictional inquiry saved locally. This is not a Clio delivery confirmation."


def fixture_payload() -> dict[str, str]:
    return {
        "first_name": "Fictional",
        "last_name": "Example",
        "email": "fictional@example.invalid",
        "message": "Fictional traffic inquiry for integration tests only.",
    }
