import os
from datetime import datetime
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger
from sqlalchemy.orm import Session

from .database import SessionLocal, Merchant
from .reports import build_monthly_report
from .whatsapp import send_message

scheduler = AsyncIOScheduler(timezone="Asia/Damascus")


def _send_monthly_reports():
    """Send monthly summary to every registered merchant on the 1st at 09:00."""
    db: Session = SessionLocal()
    try:
        now = datetime.utcnow()
        # report for the previous month
        month = now.month - 1 or 12
        year = now.year if now.month > 1 else now.year - 1

        merchants = db.query(Merchant).all()
        for merchant in merchants:
            try:
                report = build_monthly_report(db, merchant.phone, year, month)
                send_message(merchant.phone, report)
            except Exception as exc:
                print(f"[scheduler] failed to send report to {merchant.phone}: {exc}")
    finally:
        db.close()


def start():
    scheduler.add_job(
        _send_monthly_reports,
        CronTrigger(day=1, hour=9, minute=0),
        id="monthly_reports",
        replace_existing=True,
    )
    scheduler.start()


def stop():
    scheduler.shutdown(wait=False)
