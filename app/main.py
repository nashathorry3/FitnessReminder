import os
from contextlib import asynccontextmanager
from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, Form, Request, HTTPException
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session

from .database import init_db, SessionLocal, Transaction, Merchant
from .transcriber import transcribe_audio
from .accounting import parse_transaction, format_confirmation, format_unknown
from .reports import build_daily_report, build_monthly_report
from .whatsapp import send_message, get_credentials
from .scheduler import start as start_scheduler, stop as stop_scheduler


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    start_scheduler()
    yield
    stop_scheduler()


app = FastAPI(
    title="محاسب صوتي WhatsApp",
    description="نظام محاسبة صوتي للبقّالين والتجار الصغار عبر WhatsApp",
    lifespan=lifespan,
)


def _get_or_create_merchant(db: Session, phone: str) -> Merchant:
    merchant = db.query(Merchant).filter(Merchant.phone == phone).first()
    if not merchant:
        merchant = Merchant(phone=phone)
        db.add(merchant)
        db.commit()
        db.refresh(merchant)
    return merchant


@app.post("/webhook", response_class=PlainTextResponse)
async def whatsapp_webhook(
    request: Request,
    From: str = Form(...),
    Body: str = Form(default=""),
    NumMedia: int = Form(default=0),
    MediaUrl0: str = Form(default=None),
    MediaContentType0: str = Form(default=None),
):
    phone = From  # e.g. "whatsapp:+963991234567"
    db = SessionLocal()
    sid, token = get_credentials()

    try:
        merchant = _get_or_create_merchant(db, phone)

        # ─── text commands ───────────────────────────────────────────────
        text = Body.strip() if Body else ""

        if text in ("تقرير", "تقرير اليوم", "report"):
            reply = build_daily_report(db, phone)
            send_message(phone, reply)
            return "ok"

        if text in ("شهري", "تقرير شهري", "monthly"):
            reply = build_monthly_report(db, phone)
            send_message(phone, reply)
            return "ok"

        if text in ("مساعدة", "help"):
            send_message(phone, _help_text())
            return "ok"

        # ─── voice message ───────────────────────────────────────────────
        if NumMedia and NumMedia > 0 and MediaUrl0:
            content_type = MediaContentType0 or ""
            if not content_type.startswith("audio/"):
                send_message(phone, "⚠️ أرسل رسالة صوتية أو اكتب العملية نصاً.")
                return "ok"

            try:
                raw_text = await transcribe_audio(MediaUrl0, sid, token)
            except Exception as exc:
                print(f"[transcribe] error: {exc}")
                send_message(phone, "❌ لم أتمكن من سماع الرسالة، حاول مرة أخرى.")
                return "ok"

            await _save_and_reply(db, phone, merchant, raw_text, audio_url=MediaUrl0)
            return "ok"

        # ─── text transaction ────────────────────────────────────────────
        if text:
            await _save_and_reply(db, phone, merchant, text)
            return "ok"

        send_message(phone, _help_text())
        return "ok"

    finally:
        db.close()


async def _save_and_reply(
    db: Session,
    phone: str,
    merchant: Merchant,
    raw_text: str,
    audio_url: str | None = None,
):
    try:
        entry = await parse_transaction(raw_text, merchant.currency)
    except Exception as exc:
        print(f"[parse] error: {exc}")
        send_message(phone, format_unknown(raw_text))
        return

    if entry.get("type") == "unknown":
        send_message(phone, format_unknown(raw_text))
        return

    tx = Transaction(
        phone=phone,
        type=entry.get("type"),
        amount=entry.get("amount"),
        currency=entry.get("currency") or merchant.currency,
        item=entry.get("item"),
        quantity=entry.get("quantity"),
        unit=entry.get("unit"),
        counterparty=entry.get("counterparty"),
        raw_text=raw_text,
        audio_url=audio_url,
    )
    db.add(tx)
    db.commit()

    send_message(phone, format_confirmation(entry, raw_text))


def _help_text() -> str:
    return (
        "👋 أهلاً! أنا محاسبك الصوتي على WhatsApp.\n\n"
        "📌 *كيف تستخدمني:*\n"
        "• أرسل رسالة صوتية أو نصية مثل:\n"
        '  _"بعت 3 كيلو لحم بـ 80 ألف"_\n'
        '  _"اشتريت بضاعة بـ 150 ألف"_\n'
        '  _"أبو محمد أخذ بالدين 200 ألف"_\n\n'
        "📊 *تقارير:*\n"
        "• اكتب *تقرير* لتقرير اليوم\n"
        "• اكتب *شهري* للتقرير الشهري\n\n"
        "التقارير الشهرية تصل تلقائياً أول كل شهر 🗓️"
    )


@app.get("/health")
async def health():
    return {"status": "ok", "service": "whatsapp-voice-accounting"}
