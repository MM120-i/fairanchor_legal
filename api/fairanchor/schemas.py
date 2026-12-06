from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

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


class WebsiteInquiry(BaseModel):
    """Website-shaped test input. Identity fields cannot contain real contact details."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    first_name: Literal["Fictional"]
    last_name: Literal["Example"]
    email: Literal["fictional@example.invalid"]
    city: str = Field(min_length=1, max_length=80)
    matter_type: Literal[
        "speeding-tickets",
        "careless-driving",
        "distracted-driving",
        "red-light-tickets",
        "suspended-licence",
        "stunt-driving",
        "insurance-hta",
        "provincial-offences",
    ]
    message: str = Field(min_length=10, max_length=500)
    consent: Literal[True]
    website: Literal[""] = ""
