import os
import httpx
import tempfile
from openai import AsyncOpenAI

# Supports both Groq (free) and OpenAI — set GROQ_API_KEY to use Groq
_groq_key = os.getenv("GROQ_API_KEY")
if _groq_key:
    _client = AsyncOpenAI(api_key=_groq_key, base_url="https://api.groq.com/openai/v1")
    _model = "whisper-large-v3"
else:
    _client = AsyncOpenAI(api_key=os.getenv("OPENAI_API_KEY"))
    _model = "whisper-1"


async def transcribe_audio(audio_url: str, twilio_sid: str, twilio_token: str) -> str:
    """Download Twilio voice memo and transcribe it with Whisper."""
    async with httpx.AsyncClient() as http:
        resp = await http.get(audio_url, auth=(twilio_sid, twilio_token), timeout=30)
        resp.raise_for_status()
        content_type = resp.headers.get("content-type", "audio/ogg")

    ext = _ext_from_content_type(content_type)

    with tempfile.NamedTemporaryFile(suffix=ext, delete=False) as tmp:
        tmp.write(resp.content)
        tmp_path = tmp.name

    try:
        with open(tmp_path, "rb") as audio_file:
            result = await _client.audio.transcriptions.create(
                model=_model,
                file=audio_file,
                language="ar",
                prompt="بقالة، مبيعات، مشتريات، مصاريف، دين، لحم، خضار، بضاعة، ألف، مئة",
            )
        return result.text.strip()
    finally:
        os.unlink(tmp_path)


def _ext_from_content_type(ct: str) -> str:
    mapping = {
        "audio/ogg": ".ogg",
        "audio/mpeg": ".mp3",
        "audio/mp4": ".m4a",
        "audio/wav": ".wav",
        "audio/amr": ".amr",
    }
    for key, ext in mapping.items():
        if key in ct:
            return ext
    return ".ogg"
