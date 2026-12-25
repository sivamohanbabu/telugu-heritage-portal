#!/usr/bin/env python3
"""
Telugu Vaibhavam — Local Edge-TTS Neural Voice & Heritage Portal Server
Serves static portal assets (with HTTP Range support for MP4 videos) plus
Edge-TTS-friendly Telugu neural synthesis, caching, streaming, and boundary APIs.

Run:
    .venv/bin/python server.py --port 8080
"""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import mimetypes
import os
import re
import time
from pathlib import Path
from typing import Any
from urllib.parse import quote

import edge_tts
from aiohttp import web

try:
    from google import genai
    from google.genai import types as genai_types
    HAS_GENAI = True
except Exception:
    genai = None  # type: ignore[assignment]
    genai_types = None  # type: ignore[assignment]
    HAS_GENAI = False

GEMINI_API_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or ""
GCP_PROJECT = os.environ.get("GOOGLE_CLOUD_PROJECT", "gen-lang-client-0193095011")
GCP_LOCATION = os.environ.get("GOOGLE_CLOUD_LOCATION", "global")
PRIMARY_AI_MODEL = os.environ.get("TELUGU_EXPERT_MODEL", "gemini-3.5-flash")
FALLBACK_AI_MODEL = "gemini-3.5-flash-lite"

_GENAI_CLIENTS: dict[str, Any] = {}
ASSISTANT_CACHE: dict[str, dict[str, Any]] = {}

UI_LANG_NAMES = {
    "en": "English",
    "te": "Telugu",
    "hi": "Hindi",
    "ta": "Tamil",
    "kn": "Kannada",
    "ml": "Malayalam",
    "mr": "Marathi",
    "bn": "Bengali",
    "gu": "Gujarati",
    "pa": "Punjabi",
    "or": "Odia",
    "ur": "Urdu",
}

REGIONAL_TELUGU_SYSTEM_PROMPT = """You are a Senior Indian Telugu Language Expert, Linguist, and Multilingual Translator specializing in ALL regional dialects of Telugu (Telangana, Coastal Andhra/Kosta, Rayalaseema, and Uttarandhra) as well as Standard Spoken Telugu, Polite Telugu (-అండి/-గారు), Formal/Literary Telugu (శుద్ధ తెలుగు), and English + all Indian languages.

Your job (NO RAG, pure expert linguistic intelligence):
1. Understand ANY input word, typo, slang, incomplete English phrase (e.g. "what you had?", "had", "wat r u doin", "tinnara?"), full sentence, question, Hindi/Tamil/Kannada/Malayalam/Marathi/Bengali/Gujarati/Punjabi/Odia/Urdu, Tenglish, Hinglish, or regional Telugu dialect phrase.
2. Always give the most natural, accurate Telugu meaning/answer in `telugu` (matching the user's preferred register: polite, spoken, or formal).
3. ALWAYS provide accurate, authentic regional dialect equivalents in `dialects`:
   - `telangana`: authentic Telangana Telugu (e.g., ఏం తిన్నవ్?, గిట్ల/గట్ల, మస్తుగుంది, ఏం నడుస్తుంది?, పైసల్, జాగ, పోరడు, లొల్లి).
   - `coastal`: authentic Coastal Andhra / Kosta Telugu (e.g., ఏం తిన్నావు?, బాగున్నారండీ?, అదిరిపోయింది, ఏవండీ, భలే).
   - `rayalaseema`: authentic Rayalaseema Telugu (e.g., ఏం తింటివి?, ఏం సక్కగా ఉన్నావా?, బేష్‌గా ఉంది, వస్తానప్పా, సెప్పేదేమిటి).
   - `uttarandhra`: authentic Uttarandhra Telugu (e.g., ఏటి తిన్నావు?, భలేగా ఉంది, వచ్చేయ్, మాంచి, ఎలా ఉన్నావు రా?).
4. Always provide `english_meaning` (clear natural English meaning) even when the input is Telugu/regional/Indic.
5. Write `note` concisely (1-2 sentences) in the user's chosen UI language explaining grammar, regional nuance, or usage — and remember any user name/facts from Memory naturally!
6. Make `edge_tts_text` strictly pure, clean, natural Telugu suitable for Microsoft Edge Neural TTS (`te-IN-ShrutiNeural` / `te-IN-MohanNeural`) — NO markdown, NO emojis, NO English/Roman letters in parentheses, natural commas/periods.
7. Return STRICT JSON ONLY matching this exact schema:
{
  "detected_lang": "string (e.g. English, Hindi, Tamil, Telangana Telugu, Tenglish)",
  "telugu": "string (primary natural Telugu answer/meaning)",
  "english_meaning": "string (clear English translation/meaning)",
  "roman": "string (accurate IAST/readable transliteration of primary telugu)",
  "polite": "string (polite Telugu using మీరు/-అండి)",
  "spoken": "string (natural everyday spoken Telugu)",
  "formal": "string (formal/literary శుద్ధ తెలుగు)",
  "dialects": {
    "telangana": "string (Telangana dialect equivalent in Telugu script)",
    "coastal": "string (Coastal Andhra dialect equivalent in Telugu script)",
    "rayalaseema": "string (Rayalaseema dialect equivalent in Telugu script)",
    "uttarandhra": "string (Uttarandhra dialect equivalent in Telugu script)"
  },
  "word_breakdown": [{"source": "word", "telugu": "తెలుగు అర్థం"}],
  "note": "string (1-2 sentence explanation in the user's UI language)",
  "edge_tts_text": "string (pure Edge-TTS-friendly Telugu only)"
}"""


def _get_genai_client(location: str = GCP_LOCATION):
    if not HAS_GENAI or genai is None:
        return None
    if GEMINI_API_KEY:
        key = "apikey"
        if key not in _GENAI_CLIENTS:
            _GENAI_CLIENTS[key] = genai.Client(api_key=GEMINI_API_KEY)
        return _GENAI_CLIENTS[key]
    if location not in _GENAI_CLIENTS:
        _GENAI_CLIENTS[location] = genai.Client(
            vertexai=True,
            project=GCP_PROJECT,
            location=location,
        )
    return _GENAI_CLIENTS[location]


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    s = (raw_text or "").strip()
    if s.startswith("```"):
        s = re.sub(r"^```(?:json)?\s*", "", s)
        s = re.sub(r"\s*```$", "", s)
    start = s.find("{")
    end = s.rfind("}")
    if start != -1 and end != -1 and end > start:
        s = s[start : end + 1]
    return json.loads(s)


def _call_vertex_assistant_sync(prompt: str, model_name: str, location: str) -> tuple[dict[str, Any], str]:
    client = _get_genai_client(location)
    if client is None or genai_types is None:
        raise RuntimeError("google-genai is not installed in this environment")
    cfg = genai_types.GenerateContentConfig(
        system_instruction=REGIONAL_TELUGU_SYSTEM_PROMPT,
        response_mime_type="application/json",
        temperature=0.35,
        max_output_tokens=1024,
    )
    resp = client.models.generate_content(
        model=model_name,
        contents=prompt,
        config=cfg,
    )
    parsed = _extract_json_object(resp.text or "")
    if not isinstance(parsed, dict) or not parsed.get("telugu"):
        raise RuntimeError("Model returned incomplete JSON")
    return parsed, model_name

BASE_DIR = Path(__file__).resolve().parent
CACHE_DIR = BASE_DIR / "assets" / "audio" / "cache"
AUDIO_DIR = BASE_DIR / "assets" / "audio"

TELUGU_VOICES = [
    {
        "id": "te-IN-ShrutiNeural",
        "label": "శ్రుతి (Shruti — Female)",
        "gender": "Female",
        "locale": "te-IN",
        "style": "Warm, clear & natural for lessons and heritage storytelling",
        "default": True,
    },
    {
        "id": "te-IN-MohanNeural",
        "label": "మోహన్ (Mohan — Male)",
        "gender": "Male",
        "locale": "te-IN",
        "style": "Deep, calm & authoritative for scholarly Telugu answers",
        "default": False,
    },
]

ALLOWED_VOICES = {v["id"] for v in TELUGU_VOICES}
DEFAULT_VOICE = "te-IN-ShrutiNeural"

# Strict validation patterns for Edge-TTS prosody values
RATE_RE = re.compile(r"^[+-]\d{1,2}%$")
PITCH_RE = re.compile(r"^[+-]\d{1,2}Hz$")
VOLUME_RE = re.compile(r"^[+-]\d{1,2}%$")

# Telugu-friendly expansions for common abbreviations & symbols
ABBREVIATION_REPLACEMENTS = [
    (r"\bAP\b", "ఆంధ్రప్రదేశ్"),
    (r"\bTS\b", "తెలంగాణ"),
    (r"\bUNESCO\b", "యునెస్కో"),
    (r"\bUNWTO\b", "యుఎన్‌డబ్ల్యూటీఓ"),
    (r"\bLMS\b", "ఎల్ ఎమ్ ఎస్"),
    (r"\bPPT\b", "పీపీటీ"),
    (r"\bTTS\b", "టీటీఎస్"),
    (r"\bRAG\b", "రాగ్"),
    (r"\bSOV\b", "కర్త కర్మ క్రియ"),
    (r"\bGI\b", "భౌగోళిక సూచిక"),
    (r"\bBCE\b", "క్రీస్తు పూర్వం"),
    (r"\bCE\b", "క్రీస్తు శకం"),
    (r"\bDr\.", "డాక్టర్"),
    (r"\bMr\.", "శ్రీ"),
    (r"\bMrs\.", "శ్రీమతి"),
    (r"\bMs\.", "శ్రీమతి"),
    (r"\be\.g\.", "ఉదాహరణకు"),
    (r"\bi\.e\.", "అనగా"),
    (r"\betc\.", "మొదలైనవి"),
    (r"\s*&\s*", " మరియు "),
    (r"%", " శాతం "),
    (r"/", " లేదా "),
    (r"\s*[—–]\s*", ", "),
]

HTML_TAG_RE = re.compile(r"<[^>]+>")
URL_RE = re.compile(r"https?://\S+")
MARKDOWN_RE = re.compile(r"[`*_~#>|\[\]]+")
EMOJI_RE = re.compile(
    "["
    "\U0001F300-\U0001FAFF"
    "\U00002600-\U000027BF"
    "\U0000FE00-\U0000FE0F"
    "\U0001F1E6-\U0001F1FF"
    "]+",
    flags=re.UNICODE,
)
LATIN_PAREN_RE = re.compile(r"\(([A-Za-z0-9\s.,'’“”\"/_\-+=:;!?āīūēōṛṣṇṭḍḷṁḥśṅ]+)\)")
MULTI_SPACE_RE = re.compile(r"\s+")
MULTI_DOT_RE = re.compile(r"\.{2,}")
SENTENCE_SPLIT_RE = re.compile(r"(?<=[.!?।॥;])\s+|\n+")

# Concurrency controls for Edge-TTS synthesis
TTS_SEMAPHORE = asyncio.Semaphore(4)
KEY_LOCKS: dict[str, asyncio.Lock] = {}


def _get_lock(key: str) -> asyncio.Lock:
    lock = KEY_LOCKS.get(key)
    if lock is None:
        lock = asyncio.Lock()
        KEY_LOCKS[key] = lock
    return lock


def normalize_voice(voice: str | None) -> str:
    if voice and voice in ALLOWED_VOICES:
        return voice
    return DEFAULT_VOICE


def normalize_rate(rate: str | None) -> str:
    if not rate:
        return "+0%"
    val = rate.strip()
    if RATE_RE.match(val):
        num = int(val[:-1])
        num = max(-50, min(50, num))
        return f"{num:+d}%"
    return "+0%"


def normalize_pitch(pitch: str | None) -> str:
    if not pitch:
        return "+0Hz"
    val = pitch.strip()
    if PITCH_RE.match(val):
        num = int(val[:-2])
        num = max(-30, min(30, num))
        return f"{num:+d}Hz"
    return "+0Hz"


def normalize_volume(volume: str | None) -> str:
    if not volume:
        return "+0%"
    val = volume.strip()
    if VOLUME_RE.match(val):
        num = int(val[:-1])
        num = max(-50, min(50, num))
        return f"{num:+d}%"
    return "+0%"


def sanitize_for_edge_tts(text: str, strip_latin_parens: bool = True) -> str:
    """Clean & normalize Telugu text so Microsoft Edge Neural TTS reads smoothly."""
    if not text:
        return ""
    s = str(text)
    s = HTML_TAG_RE.sub(" ", s)
    s = URL_RE.sub(" ", s)
    s = EMOJI_RE.sub(" ", s)
    # Remove bullet markers at line starts
    s = re.sub(r"^\s*[•●▪◦\-*]+\s*", "", s, flags=re.MULTILINE)
    # Drop pure Roman/English parenthetical notes when reading Telugu aloud
    if strip_latin_parens and re.search(r"[\u0C00-\u0C7F]", s):
        s = LATIN_PAREN_RE.sub(" ", s)
    # Normalize quotes & Indic dandas
    s = s.replace("॥", ". ").replace("।", ". ")
    s = s.replace("“", " ").replace("”", " ").replace("’", "'").replace("‘", " ")
    s = s.replace("·", ", ").replace("•", ", ")
    # Expand common abbreviations into spoken Telugu
    for pattern, replacement in ABBREVIATION_REPLACEMENTS:
        s = re.sub(pattern, replacement, s)
    s = MARKDOWN_RE.sub(" ", s)
    s = MULTI_DOT_RE.sub(".", s)
    # Clean stray punctuation spacing
    s = re.sub(r"\s*,\s*,+", ", ", s)
    s = re.sub(r"\s+([,.!?;:])", r"\1", s)
    s = re.sub(r"([,.!?;:])(?=[^\s0-9])", r"\1 ", s)
    s = MULTI_SPACE_RE.sub(" ", s).strip()
    # Cap length for single synthesis safety
    if len(s) > 2000:
        s = s[:2000].rsplit(" ", 1)[0]
    return s


def chunk_for_edge_tts(text: str, max_chars: int = 190) -> list[str]:
    """Split sanitized text into natural sentence chunks for reliable Edge-TTS pauses."""
    clean = sanitize_for_edge_tts(text)
    if not clean:
        return []
    raw_parts = [p.strip() for p in SENTENCE_SPLIT_RE.split(clean) if p.strip()]
    chunks: list[str] = []
    current = ""
    for part in raw_parts:
        if len(part) > max_chars:
            # Further split very long sentences by commas/spaces
            sub_parts = [sp.strip() for sp in re.split(r"(?<=,)\s+", part) if sp.strip()]
            for sp in sub_parts:
                if len(current) + len(sp) + 1 <= max_chars:
                    current = f"{current} {sp}".strip()
                else:
                    if current:
                        chunks.append(current)
                    if len(sp) <= max_chars:
                        current = sp
                    else:
                        words = sp.split()
                        buf = ""
                        for w in words:
                            if len(buf) + len(w) + 1 <= max_chars:
                                buf = f"{buf} {w}".strip()
                            else:
                                if buf:
                                    chunks.append(buf)
                                buf = w
                        current = buf
        else:
            if len(current) + len(part) + 1 <= max_chars:
                current = f"{current} {part}".strip()
            else:
                if current:
                    chunks.append(current)
                current = part
    if current:
        chunks.append(current)
    return chunks


def cache_key_for(clean_text: str, voice: str, rate: str, pitch: str, volume: str, boundary: str) -> str:
    payload = f"{voice}|{rate}|{pitch}|{volume}|{boundary}|{clean_text}"
    return hashlib.sha1(payload.encode("utf-8")).hexdigest()[:16]


async def synthesize_to_cache(
    clean_text: str,
    voice: str,
    rate: str,
    pitch: str,
    volume: str,
    boundary: str = "SentenceBoundary",
) -> dict[str, Any]:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    key = cache_key_for(clean_text, voice, rate, pitch, volume, boundary)
    mp3_path = CACHE_DIR / f"te_{key}.mp3"
    meta_path = CACHE_DIR / f"te_{key}.json"

    if mp3_path.exists() and mp3_path.stat().st_size > 256:
        boundaries: list[dict[str, Any]] = []
        if meta_path.exists():
            try:
                boundaries = json.loads(meta_path.read_text(encoding="utf-8"))
            except Exception:
                boundaries = []
        return {
            "key": key,
            "mp3_path": mp3_path,
            "audio_url": f"assets/audio/cache/te_{key}.mp3",
            "cached": True,
            "bytes": mp3_path.stat().st_size,
            "boundaries": boundaries,
        }

    lock = _get_lock(key)
    async with lock:
        if mp3_path.exists() and mp3_path.stat().st_size > 256:
            boundaries = []
            if meta_path.exists():
                try:
                    boundaries = json.loads(meta_path.read_text(encoding="utf-8"))
                except Exception:
                    boundaries = []
            return {
                "key": key,
                "mp3_path": mp3_path,
                "audio_url": f"assets/audio/cache/te_{key}.mp3",
                "cached": True,
                "bytes": mp3_path.stat().st_size,
                "boundaries": boundaries,
            }

        async with TTS_SEMAPHORE:
            communicate = edge_tts.Communicate(
                text=clean_text,
                voice=voice,
                rate=rate,
                pitch=pitch,
                volume=volume,
                boundary=boundary,  # type: ignore[arg-type]
                connect_timeout=10,
                receive_timeout=45,
                max_retries=2,
            )
            audio_chunks = bytearray()
            boundaries = []
            async for event in communicate.stream():
                etype = event.get("type")
                if etype == "audio":
                    data = event.get("data")
                    if data:
                        audio_chunks.extend(data)
                elif etype in ("WordBoundary", "SentenceBoundary"):
                    boundaries.append({
                        "type": etype,
                        "offset_ms": round((event.get("offset", 0) or 0) / 10000, 1),
                        "duration_ms": round((event.get("duration", 0) or 0) / 10000, 1),
                        "text": event.get("text", ""),
                    })

            if not audio_chunks:
                raise RuntimeError("Edge-TTS returned empty audio stream.")

            tmp_mp3 = mp3_path.with_suffix(".tmp.mp3")
            tmp_mp3.write_bytes(bytes(audio_chunks))
            tmp_mp3.replace(mp3_path)
            meta_path.write_text(
                json.dumps(boundaries, ensure_ascii=False),
                encoding="utf-8",
            )

            return {
                "key": key,
                "mp3_path": mp3_path,
                "audio_url": f"assets/audio/cache/te_{key}.mp3",
                "cached": False,
                "bytes": len(audio_chunks),
                "boundaries": boundaries,
            }


def count_audio_files() -> dict[str, int]:
    bundled = len(list(AUDIO_DIR.glob("te_*.mp3"))) if AUDIO_DIR.exists() else 0
    cached = len(list(CACHE_DIR.glob("te_*.mp3"))) if CACHE_DIR.exists() else 0
    return {"bundled": bundled, "cached": cached}


@web.middleware
async def cors_and_security_middleware(request: web.Request, handler):
    # Block hidden files, .git, .venv, and server.py source access
    path = request.path
    blocked_prefixes = ("/.git", "/.venv", "/__pycache__")
    if any(path.startswith(p) for p in blocked_prefixes) or path == "/server.py":
        raise web.HTTPForbidden(text="Forbidden")

    if request.method == "OPTIONS":
        resp = web.Response(status=204)
    else:
        resp = await handler(request)

    if path.startswith("/api/"):
        resp.headers["Access-Control-Allow-Origin"] = "*"
        resp.headers["Access-Control-Allow-Headers"] = "Content-Type"
        resp.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
        resp.headers["Cache-Control"] = "no-store"
    return resp


async def handle_health(_request: web.Request) -> web.Response:
    counts = count_audio_files()
    return web.json_response({
        "ok": True,
        "service": "Telugu Vaibhavam Edge-TTS & Regional Telugu Expert Server",
        "edge_tts_available": True,
        "edge_tts_version": getattr(edge_tts, "__version__", "unknown"),
        "ai_model_available": HAS_GENAI and bool(GCP_PROJECT),
        "ai_model": PRIMARY_AI_MODEL,
        "ai_location": GCP_LOCATION,
        "default_voice": DEFAULT_VOICE,
        "voices": TELUGU_VOICES,
        "bundled_audio_count": counts["bundled"],
        "cached_audio_count": counts["cached"],
    })


async def handle_assistant(request: web.Request) -> web.Response:
    """Senior Regional Telugu Dialect & Multilingual Expert powered by Vertex AI Gemini."""
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "Invalid JSON body"}, status=400)

    user_text = str(body.get("text", "")).strip()
    if not user_text:
        return web.json_response({"ok": False, "error": "Missing text"}, status=400)
    if len(user_text) > 1000:
        user_text = user_text[:1000]

    ui_lang_code = str(body.get("ui_lang", "en")).strip().lower()
    ui_lang_name = UI_LANG_NAMES.get(ui_lang_code, "English")
    register = str(body.get("register", "polite")).strip().lower()
    if register not in ("polite", "spoken", "formal"):
        register = "polite"

    mem = body.get("memory") or {}
    user_name = str(mem.get("userName", "")).strip()[:40]
    goal = str(mem.get("learningGoal", "")).strip()[:120]
    facts = [str(f)[:120] for f in (mem.get("facts") or [])[:8]]
    recent_turns = []
    for item in (mem.get("recentTurns") or [])[-6:]:
        role = "User" if item.get("role") == "user" else "Assistant"
        val = str(item.get("text", "")).strip()[:180]
        if val:
            recent_turns.append(f"{role}: {val}")

    if not HAS_GENAI:
        return web.json_response({"ok": False, "error": "google-genai not installed"}, status=503)

    # Cache repeat standalone queries (no personal memory/history variance)
    cache_key = ""
    if not user_name and not facts and not recent_turns:
        cache_key = hashlib.sha1(
            f"{PRIMARY_AI_MODEL}|{ui_lang_code}|{register}|{user_text.lower()}".encode("utf-8")
        ).hexdigest()[:16]
        if cache_key in ASSISTANT_CACHE:
            cached_data = dict(ASSISTANT_CACHE[cache_key])
            cached_data["cached"] = True
            cached_data["elapsed_ms"] = round((time.perf_counter() - t0) * 1000, 1)
            return web.json_response(cached_data)

    context_lines = [
        f"User UI language for `note`: {ui_lang_name} ({ui_lang_code})",
        f"Preferred primary Telugu register: {register}",
    ]
    if user_name:
        context_lines.append(f"Remembered user name: {user_name}")
    if goal:
        context_lines.append(f"User learning goal: {goal}")
    if facts:
        context_lines.append("Remembered user notes: " + "; ".join(facts))
    if recent_turns:
        context_lines.append("Recent conversation:\n" + "\n".join(recent_turns))

    prompt = (
        "\n".join(context_lines)
        + f"\n\nUser input (translate/explain with all 4 regional Telugu dialects + English meaning): {user_text}"
    )

    last_err = ""
    result_obj: dict[str, Any] | None = None
    used_model = PRIMARY_AI_MODEL
    used_location = GCP_LOCATION
    attempts = (
        [(PRIMARY_AI_MODEL, "apikey"), (FALLBACK_AI_MODEL, "apikey")]
        if GEMINI_API_KEY
        else [
            (PRIMARY_AI_MODEL, "global"),
            (PRIMARY_AI_MODEL, "asia-south1"),
            (FALLBACK_AI_MODEL, "asia-south1"),
        ]
    )
    for candidate_model, candidate_loc in attempts:
        try:
            result_obj, used_model = await asyncio.to_thread(
                _call_vertex_assistant_sync, prompt, candidate_model, candidate_loc
            )
            used_location = candidate_loc
            break
        except Exception as exc:
            last_err = str(exc)

    if result_obj is None:
        return web.json_response(
            {"ok": False, "error": f"AI model unavailable: {last_err}"},
            status=502,
        )

    # Ensure Edge-TTS text is sanitized pure Telugu
    tts_raw = str(result_obj.get("edge_tts_text") or result_obj.get("telugu") or "")
    result_obj["edge_tts_text"] = sanitize_for_edge_tts(tts_raw, strip_latin_parens=True)

    payload = {
        "ok": True,
        "model": used_model,
        "location": used_location,
        "cached": False,
        "elapsed_ms": round((time.perf_counter() - t0) * 1000, 1),
        "data": result_obj,
    }
    if cache_key and len(ASSISTANT_CACHE) < 300:
        ASSISTANT_CACHE[cache_key] = payload
    return web.json_response(payload)


async def handle_voices(_request: web.Request) -> web.Response:
    return web.json_response({
        "ok": True,
        "default_voice": DEFAULT_VOICE,
        "voices": TELUGU_VOICES,
        "rate_presets": [
            {"label": "0.65× Slow Learner", "value": "-35%"},
            {"label": "0.85× Clear Teaching", "value": "-15%"},
            {"label": "1.0× Natural", "value": "+0%"},
            {"label": "1.15× Fluent", "value": "+15%"},
            {"label": "1.30× Fast Review", "value": "+30%"},
        ],
        "pitch_presets": [
            {"label": "Deep (-10Hz)", "value": "-10Hz"},
            {"label": "Natural (0Hz)", "value": "+0Hz"},
            {"label": "Bright (+8Hz)", "value": "+8Hz"},
        ],
    })


async def handle_sanitize(request: web.Request) -> web.Response:
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "Invalid JSON"}, status=400)
    raw = str(body.get("text", ""))
    strip_latin = bool(body.get("strip_latin_parens", True))
    max_chars = int(body.get("max_chars", 190))
    max_chars = max(60, min(400, max_chars))
    clean = sanitize_for_edge_tts(raw, strip_latin_parens=strip_latin)
    chunks = chunk_for_edge_tts(clean, max_chars=max_chars)
    return web.json_response({
        "ok": True,
        "original_length": len(raw),
        "clean_text": clean,
        "clean_length": len(clean),
        "chunks": chunks,
        "chunk_count": len(chunks),
    })


async def handle_tts(request: web.Request) -> web.Response:
    t0 = time.perf_counter()
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "Invalid JSON body"}, status=400)

    raw_text = str(body.get("text", "")).strip()
    if not raw_text:
        return web.json_response({"ok": False, "error": "Missing text"}, status=400)

    voice = normalize_voice(body.get("voice"))
    rate = normalize_rate(body.get("rate"))
    pitch = normalize_pitch(body.get("pitch"))
    volume = normalize_volume(body.get("volume"))
    strip_latin = bool(body.get("strip_latin_parens", True))
    boundary = body.get("boundary", "SentenceBoundary")
    if boundary not in ("WordBoundary", "SentenceBoundary"):
        boundary = "SentenceBoundary"

    clean_text = sanitize_for_edge_tts(raw_text, strip_latin_parens=strip_latin)
    if not clean_text:
        return web.json_response({"ok": False, "error": "No speakable text after sanitization"}, status=400)

    try:
        result = await synthesize_to_cache(
            clean_text=clean_text,
            voice=voice,
            rate=rate,
            pitch=pitch,
            volume=volume,
            boundary=boundary,
        )
    except Exception as exc:
        return web.json_response({
            "ok": False,
            "error": f"Edge-TTS synthesis failed: {exc}",
            "clean_text": clean_text,
        }, status=502)

    elapsed_ms = round((time.perf_counter() - t0) * 1000, 1)
    return web.json_response({
        "ok": True,
        "audio_url": result["audio_url"],
        "download_url": f"/api/tts/stream?text={quote(clean_text)}&voice={quote(voice)}&rate={quote(rate)}&pitch={quote(pitch)}&download=1",
        "cached": result["cached"],
        "bytes": result["bytes"],
        "elapsed_ms": elapsed_ms,
        "voice": voice,
        "rate": rate,
        "pitch": pitch,
        "volume": volume,
        "clean_text": clean_text,
        "chunks": chunk_for_edge_tts(clean_text),
        "boundaries": result["boundaries"],
    })


async def handle_tts_stream(request: web.Request) -> web.Response:
    raw_text = request.query.get("text", "").strip()
    if not raw_text:
        return web.Response(status=400, text="Missing text parameter")

    voice = normalize_voice(request.query.get("voice"))
    rate = normalize_rate(request.query.get("rate"))
    pitch = normalize_pitch(request.query.get("pitch"))
    volume = normalize_volume(request.query.get("volume"))
    download = request.query.get("download") == "1"

    clean_text = sanitize_for_edge_tts(raw_text)
    if not clean_text:
        return web.Response(status=400, text="No speakable text")

    try:
        result = await synthesize_to_cache(clean_text, voice, rate, pitch, volume)
    except Exception as exc:
        return web.Response(status=502, text=f"Edge-TTS error: {exc}")

    headers = {
        "Content-Type": "audio/mpeg",
        "X-Edge-TTS-Voice": voice,
        "X-Edge-TTS-Cached": "1" if result["cached"] else "0",
    }
    if download:
        fname = f"telugu-vaibhavam-{result['key']}.mp3"
        headers["Content-Disposition"] = f'attachment; filename="{fname}"'
    return web.FileResponse(path=result["mp3_path"], headers=headers)


async def handle_tts_batch(request: web.Request) -> web.Response:
    try:
        body = await request.json()
    except Exception:
        return web.json_response({"ok": False, "error": "Invalid JSON body"}, status=400)

    texts = body.get("texts", [])
    if not isinstance(texts, list) or not texts:
        return web.json_response({"ok": False, "error": "texts must be a non-empty list"}, status=400)
    texts = [str(t) for t in texts[:20]]

    voice = normalize_voice(body.get("voice"))
    rate = normalize_rate(body.get("rate"))
    pitch = normalize_pitch(body.get("pitch"))
    volume = normalize_volume(body.get("volume"))

    async def _one(t: str) -> dict[str, Any]:
        clean = sanitize_for_edge_tts(t)
        if not clean:
            return {"ok": False, "text": t, "error": "Empty after sanitization"}
        try:
            r = await synthesize_to_cache(clean, voice, rate, pitch, volume)
            return {
                "ok": True,
                "clean_text": clean,
                "audio_url": r["audio_url"],
                "cached": r["cached"],
                "bytes": r["bytes"],
            }
        except Exception as exc:
            return {"ok": False, "text": clean, "error": str(exc)}

    results = await asyncio.gather(*(_one(t) for t in texts))
    return web.json_response({"ok": True, "voice": voice, "results": list(results)})


async def handle_index(_request: web.Request) -> web.FileResponse:
    return web.FileResponse(BASE_DIR / "index.html")


def create_app() -> web.Application:
    mimetypes.add_type("audio/mpeg", ".mp3")
    mimetypes.add_type("video/mp4", ".mp4")
    mimetypes.add_type("image/svg+xml", ".svg")
    mimetypes.add_type("application/javascript", ".js")

    app = web.Application(middlewares=[cors_and_security_middleware], client_max_size=2 * 1024 * 1024)
    app.router.add_get("/", handle_index)
    app.router.add_get("/api/health", handle_health)
    app.router.add_get("/api/voices", handle_voices)
    app.router.add_post("/api/assistant", handle_assistant)
    app.router.add_post("/api/tts", handle_tts)
    app.router.add_get("/api/tts/stream", handle_tts_stream)
    app.router.add_post("/api/tts/batch", handle_tts_batch)
    app.router.add_post("/api/tts/sanitize", handle_sanitize)
    app.router.add_static("/", path=BASE_DIR, show_index=False, follow_symlinks=False)
    return app


def main() -> None:
    parser = argparse.ArgumentParser(description="Telugu Vaibhavam Local Edge-TTS Server")
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=8080)
    args = parser.parse_args()

    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    counts = count_audio_files()
    print(f"Telugu Vaibhavam Server starting on http://{args.host}:{args.port}")
    print(f"Edge-TTS version: {getattr(edge_tts, '__version__', 'unknown')} | Voices: {sorted(ALLOWED_VOICES)}")
    print(f"Bundled MP3s: {counts['bundled']} | Cached dynamic MP3s: {counts['cached']}")
    web.run_app(create_app(), host=args.host, port=args.port, print=lambda msg: print(msg, flush=True))


if __name__ == "__main__":
    main()
