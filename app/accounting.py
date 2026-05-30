import os
import json
from anthropic import AsyncAnthropic

_client = AsyncAnthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

SYSTEM_PROMPT = """أنت محاسب ذكي متخصص في تحليل رسائل البقّالين والتجار الصغار العرب.
مهمتك: استخرج من النص قيداً محاسبياً واحداً بصيغة JSON.

الأنواع المتاحة:
- sale: بيع (بعت، اشترى مني، بضاعة طلعت)
- purchase: شراء (اشتريت، جاتني بضاعة، دفعت للمورد)
- expense: مصروف (دفعت إيجار، فاتورة كهرباء، راتب)
- debt: دين على عميل (أخذ بالدين، على الحساب)
- payment: تسديد دين (دفع، سدّد، أعطاني)
- unknown: إذا لم تستطع التحديد

العملات الشائعة: SYP (سوري)، EGP (مصري)، YER (يمني)، USD (دولار)
إذا ذُكرت "ألف" دون عملة، افترض العملة المحلية للمستخدم.

أمثلة على الإدخال والمخرجات:
- "بعت 3 كيلو لحم بـ 80 ألف" → {"type":"sale","amount":80000,"currency":"SYP","item":"لحم","quantity":3,"unit":"كيلو"}
- "اشتريت صناديق بيض 12 صندوق بـ 150 ألف" → {"type":"purchase","amount":150000,"currency":"SYP","item":"بيض","quantity":12,"unit":"صندوق"}
- "أبو محمد أخذ بضاعة بـ 200 ألف دين" → {"type":"debt","amount":200000,"currency":"SYP","counterparty":"أبو محمد"}
- "خالد سدّد الـ 50 ألف" → {"type":"payment","amount":50000,"currency":"SYP","counterparty":"خالد"}
- "دفعت إيجار المحل 300 ألف" → {"type":"expense","amount":300000,"currency":"SYP","item":"إيجار"}

أعد JSON فقط، بدون أي نص إضافي. الحقول الاختيارية أرسلها null إذا لم تُذكر."""


async def parse_transaction(text: str, merchant_currency: str = "SYP") -> dict:
    """Use Claude to extract a structured accounting entry from Arabic text."""
    prompt = f"العملة الافتراضية للتاجر: {merchant_currency}\n\nالنص: {text}"

    message = await _client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=512,
        system=SYSTEM_PROMPT,
        messages=[{"role": "user", "content": prompt}],
    )

    raw = message.content[0].text.strip()
    # strip markdown code fences if present
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


def format_confirmation(entry: dict, raw_text: str) -> str:
    """Build a human-readable Arabic confirmation message."""
    type_labels = {
        "sale": "بيع",
        "purchase": "شراء",
        "expense": "مصروف",
        "debt": "دين",
        "payment": "تسديد",
        "unknown": "غير محدد",
    }

    kind = type_labels.get(entry.get("type", "unknown"), "غير محدد")
    amount = entry.get("amount")
    currency = entry.get("currency", "")
    item = entry.get("item")
    qty = entry.get("quantity")
    unit = entry.get("unit")
    party = entry.get("counterparty")

    lines = [f"✅ تم تسجيل القيد:\n\n🏷️ النوع: {kind}"]

    if item:
        if qty and unit:
            lines.append(f"📦 البضاعة: {qty} {unit} {item}")
        elif item:
            lines.append(f"📦 البند: {item}")

    if amount:
        lines.append(f"💰 المبلغ: {int(amount):,} {currency}")

    if party:
        lines.append(f"👤 الطرف: {party}")

    lines.append(f"\n🎙️ النص: _{raw_text}_")
    lines.append("\nأرسل *تقرير* لعرض ملخص اليوم، أو *شهري* للتقرير الشهري.")

    return "\n".join(lines)


def format_unknown(raw_text: str) -> str:
    return (
        f"⚠️ لم أفهم العملية جيداً.\n\n"
        f"🎙️ سمعت: _{raw_text}_\n\n"
        "حاول مرة أخرى مثلاً:\n"
        '• "بعت 2 كيلو بطاطا بـ 5 آلاف"\n'
        '• "اشتريت بضاعة بـ 100 ألف"\n'
        '• "أبو علي أخذ بالدين 30 ألف"'
    )
