from datetime import datetime, date
from calendar import monthrange
from sqlalchemy.orm import Session
from sqlalchemy import func, extract

from .database import Transaction


def _month_range(year: int, month: int):
    _, last_day = monthrange(year, month)
    start = datetime(year, month, 1)
    end = datetime(year, month, last_day, 23, 59, 59)
    return start, end


def _day_range(d: date):
    start = datetime(d.year, d.month, d.day, 0, 0, 0)
    end = datetime(d.year, d.month, d.day, 23, 59, 59)
    return start, end


def _aggregate(db: Session, phone: str, start: datetime, end: datetime) -> dict:
    rows = (
        db.query(Transaction)
        .filter(
            Transaction.phone == phone,
            Transaction.created_at >= start,
            Transaction.created_at <= end,
        )
        .all()
    )

    totals = {"sale": 0.0, "purchase": 0.0, "expense": 0.0, "debt": 0.0, "payment": 0.0}
    count = {"sale": 0, "purchase": 0, "expense": 0, "debt": 0, "payment": 0}

    for r in rows:
        if r.type in totals:
            totals[r.type] += r.amount or 0
            count[r.type] += 1

    net_profit = totals["sale"] - totals["purchase"] - totals["expense"]
    net_debt = totals["debt"] - totals["payment"]

    return {
        "totals": totals,
        "count": count,
        "net_profit": net_profit,
        "net_debt": net_debt,
        "transactions": rows,
    }


def build_daily_report(db: Session, phone: str, d: date | None = None) -> str:
    if d is None:
        d = date.today()
    start, end = _day_range(d)
    data = _aggregate(db, phone, start, end)
    label = d.strftime("%Y/%m/%d")
    return _render_report(data, f"تقرير يوم {label}")


def build_monthly_report(db: Session, phone: str, year: int | None = None, month: int | None = None) -> str:
    now = datetime.utcnow()
    year = year or now.year
    month = month or now.month
    start, end = _month_range(year, month)
    data = _aggregate(db, phone, start, end)

    month_names = [
        "", "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    ]
    label = f"{month_names[month]} {year}"
    return _render_report(data, f"تقرير شهر {label}")


def _render_report(data: dict, title: str) -> str:
    t = data["totals"]
    c = data["count"]
    profit = data["net_profit"]
    debt = data["net_debt"]

    profit_icon = "📈" if profit >= 0 else "📉"
    debt_icon = "🔴" if debt > 0 else "✅"

    lines = [
        f"📊 *{title}*\n",
        f"💚 المبيعات:   {int(t['sale']):>12,}  ({c['sale']} عملية)",
        f"🔵 المشتريات: {int(t['purchase']):>12,}  ({c['purchase']} عملية)",
        f"🟡 المصاريف:  {int(t['expense']):>12,}  ({c['expense']} عملية)",
        f"─────────────────────────",
        f"{profit_icon} صافي الربح:  {int(profit):>12,}",
        f"",
        f"🔴 ديون مسجّلة: {int(t['debt']):>10,}  ({c['debt']} عملية)",
        f"💵 تسديدات:    {int(t['payment']):>10,}  ({c['payment']} عملية)",
        f"{debt_icon} صافي الديون: {int(debt):>10,}",
    ]

    return "\n".join(lines)
