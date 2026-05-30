"""Integration tests for the database layer using an in-memory SQLite."""
import pytest
from datetime import datetime, date
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.database import Base, Transaction, Merchant
from app.reports import build_daily_report, build_monthly_report


@pytest.fixture
def db():
    engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(bind=engine)
    session = Session()
    yield session
    session.close()


def _tx(phone, type_, amount, currency="SYP", created_at=None):
    return Transaction(
        phone=phone,
        type=type_,
        amount=amount,
        currency=currency,
        raw_text="test",
        created_at=created_at or datetime.utcnow(),
    )


def test_merchant_creation(db):
    m = Merchant(phone="whatsapp:+963991000000")
    db.add(m)
    db.commit()
    assert db.query(Merchant).count() == 1


def test_daily_report_empty(db):
    report = build_daily_report(db, "whatsapp:+963991000000", date.today())
    assert "0" in report or "تقرير" in report


def test_daily_report_with_sales(db):
    phone = "whatsapp:+963991000001"
    db.add(_tx(phone, "sale", 80000))
    db.add(_tx(phone, "sale", 50000))
    db.add(_tx(phone, "purchase", 30000))
    db.commit()

    report = build_daily_report(db, phone, date.today())
    assert "130,000" in report   # total sales
    assert "30,000" in report    # total purchases
    assert "100,000" in report   # net profit


def test_monthly_report_with_mixed(db):
    phone = "whatsapp:+963991000002"
    now = datetime.utcnow()
    db.add(_tx(phone, "sale", 1_000_000, created_at=datetime(now.year, now.month, 5)))
    db.add(_tx(phone, "expense", 200_000, created_at=datetime(now.year, now.month, 10)))
    db.add(_tx(phone, "debt", 150_000, created_at=datetime(now.year, now.month, 15)))
    db.commit()

    report = build_monthly_report(db, phone, now.year, now.month)
    assert "1,000,000" in report
    assert "800,000" in report    # net profit = 1M - 200k
    assert "150,000" in report    # debt
