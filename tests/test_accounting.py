"""Unit tests for accounting parsing and report formatting (no external API calls)."""
import pytest
from app.accounting import format_confirmation, format_unknown
from app.reports import _render_report


def test_format_confirmation_sale():
    entry = {
        "type": "sale",
        "amount": 80000,
        "currency": "SYP",
        "item": "لحم",
        "quantity": 3,
        "unit": "كيلو",
        "counterparty": None,
    }
    msg = format_confirmation(entry, "بعت 3 كيلو لحم بـ 80 ألف")
    assert "بيع" in msg
    assert "80,000" in msg
    assert "لحم" in msg
    assert "كيلو" in msg


def test_format_confirmation_debt():
    entry = {
        "type": "debt",
        "amount": 200000,
        "currency": "SYP",
        "item": None,
        "quantity": None,
        "unit": None,
        "counterparty": "أبو محمد",
    }
    msg = format_confirmation(entry, "أبو محمد أخذ بالدين 200 ألف")
    assert "دين" in msg
    assert "أبو محمد" in msg
    assert "200,000" in msg


def test_format_unknown():
    msg = format_unknown("كلام غير مفهوم")
    assert "كلام غير مفهوم" in msg
    assert "⚠️" in msg


def test_render_report_profit():
    data = {
        "totals": {"sale": 500000, "purchase": 200000, "expense": 50000, "debt": 100000, "payment": 40000},
        "count": {"sale": 10, "purchase": 5, "expense": 2, "debt": 3, "payment": 1},
        "net_profit": 250000,
        "net_debt": 60000,
        "transactions": [],
    }
    report = _render_report(data, "تقرير تجريبي")
    assert "250,000" in report
    assert "500,000" in report
    assert "📈" in report


def test_render_report_loss():
    data = {
        "totals": {"sale": 100000, "purchase": 200000, "expense": 50000, "debt": 0, "payment": 0},
        "count": {"sale": 2, "purchase": 5, "expense": 1, "debt": 0, "payment": 0},
        "net_profit": -150000,
        "net_debt": 0,
        "transactions": [],
    }
    report = _render_report(data, "تقرير تجريبي")
    assert "📉" in report
    assert "-150,000" in report
