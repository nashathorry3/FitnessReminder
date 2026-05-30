import os
from twilio.rest import Client

_account_sid = os.getenv("TWILIO_ACCOUNT_SID", "")
_auth_token = os.getenv("TWILIO_AUTH_TOKEN", "")
_from_number = os.getenv("TWILIO_WHATSAPP_NUMBER", "whatsapp:+14155238886")


def send_message(to: str, body: str) -> None:
    """Send a WhatsApp text message via Twilio."""
    client = Client(_account_sid, _auth_token)
    to_wa = to if to.startswith("whatsapp:") else f"whatsapp:{to}"
    client.messages.create(from_=_from_number, to=to_wa, body=body)


def get_credentials() -> tuple[str, str]:
    return _account_sid, _auth_token
