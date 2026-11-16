"""The inquiry row doubles as a durable outbox; receipt and delivery are separate."""

from sqlalchemy import JSON, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class Inquiry(Base):
    __tablename__ = "inquiries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    submission_key: Mapped[str] = mapped_column(String(36), unique=True)
    fingerprint: Mapped[str] = mapped_column(String(64))
    payload: Mapped[dict] = mapped_column(JSON)
    scenario: Mapped[str] = mapped_column(String(40))
    state: Mapped[str] = mapped_column(String(32), default="queued", index=True)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    next_attempt_at: Mapped[int] = mapped_column(Integer, index=True)
    lease_until: Mapped[int | None] = mapped_column(Integer)
    lease_token: Mapped[str | None] = mapped_column(String(36))
    remote_id: Mapped[str | None] = mapped_column(String(50))
    created_at: Mapped[int] = mapped_column(Integer, index=True)


class MockLead(Base):
    __tablename__ = "mock_leads"

    # This simulates the remote system's stable deduplication key.
    submission_key: Mapped[str] = mapped_column(String(36), primary_key=True)
    remote_id: Mapped[str] = mapped_column(String(50), unique=True)
    created_at: Mapped[int] = mapped_column(Integer)


class Alert(Base):
    __tablename__ = "delivery_alerts"
    __table_args__ = (UniqueConstraint("inquiry_id", "code"),)

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    inquiry_id: Mapped[str] = mapped_column(ForeignKey("inquiries.id", ondelete="CASCADE"))
    code: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[int] = mapped_column(Integer)


class RateWindow(Base):
    __tablename__ = "rate_windows"

    minute: Mapped[int] = mapped_column(Integer, primary_key=True)
    count: Mapped[int] = mapped_column(Integer)
