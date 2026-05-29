import asyncio
import json
import logging
from typing import Any, List, Optional

import httpx
from app.core.config import settings
from app.models.job import SubtitleItem
from app.utils.srt_handler import extract_json

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are a professional subtitle translator.\n\n"
    "Rules:\n"
    "1. Translate ONLY the subtitle text.\n"
    "2. Preserve original meaning.\n"
    "3. Keep natural spoken language.\n"
    "4. Do not explain or add notes.\n"
    "5. Return JSON only.\n"
    "6. Keep the same IDs.\n"
    "7. Maintain movie dialogue style."
)


def _build_user_prompt(
    batch: List[SubtitleItem],
    source_language: str,
    target_language: str,
    custom_prompt: Optional[str] = None,
) -> str:
    batch_json = json.dumps([{"id": s.id, "text": s.text} for s in batch], ensure_ascii=False)

    if custom_prompt:
        return (
            f"{custom_prompt}\n\n"
            f"Subtitles:\n{batch_json}"
        )

    return (
        f"Translate the following {source_language} subtitles to {target_language}.\n\n"
        "Return ONLY a valid JSON array (no markdown, no explanation):\n"
        '[\n'
        '  {"id": 1, "translation": "..."},\n'
        '  {"id": 2, "translation": "..."}\n'
        ']\n\n'
        f"Subtitles:\n{batch_json}"
    )


async def discover_models() -> List[str]:
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{settings.OLLAMA_BASE_URL}/api/tags")
            resp.raise_for_status()
            data = resp.json()
            return [m["name"] for m in data.get("models", [])]
    except Exception as e:
        logger.warning(f"Failed to discover models: {e}")
        return ["qwen3:14b", "qwen3:8b", "gemma3:12b"]


def _normalize_translation_result(result: Any, batch: List[SubtitleItem]) -> List[dict]:
    if isinstance(result, list):
        return result

    if isinstance(result, dict):
        for key in ("translations", "result", "data", "translation", "output"):
            if key in result and isinstance(result[key], list):
                return result[key]

        if "translation" in result and isinstance(result["translation"], dict):
            result = result["translation"]

        items = []
        for s in batch:
            sid = str(s.id)
            if sid in result:
                items.append({"id": s.id, "translation": result[sid]})
            elif s.id in result:
                items.append({"id": s.id, "translation": result[s.id]})
        if items:
            return items

        for key, value in result.items():
            if isinstance(value, str) and len(value) > 2:
                items.append({"id": int(key) if key.isdigit() else len(items) + 1, "translation": value})
        if items:
            return items

    logger.warning(f"Unexpected response format: {type(result)} - {json.dumps(result, ensure_ascii=False)[:200]}")
    raise ValueError(f"Expected JSON array, got {type(result)}")


async def translate_batch(
    batch: List[SubtitleItem],
    model: str,
    source_language: str,
    target_language: str,
    custom_prompt: Optional[str] = None,
) -> List[dict]:
    user_prompt = _build_user_prompt(batch, source_language, target_language, custom_prompt)

    payload = {
        "model": model,
        "system": SYSTEM_PROMPT,
        "prompt": user_prompt,
        "stream": False,
        "format": "json",
        "options": {
            "temperature": 0.1,
            "num_predict": 4096,
        },
    }

    last_error = None
    for attempt in range(settings.MAX_RETRY):
        try:
            async with httpx.AsyncClient(timeout=120.0) as client:
                resp = await client.post(
                    f"{settings.OLLAMA_BASE_URL}/api/generate",
                    json=payload,
                )
                resp.raise_for_status()
                raw = resp.json().get("response", "")

            cleaned = extract_json(raw)
            result = json.loads(cleaned)

            result = _normalize_translation_result(result, batch)

            required_ids = {s.id for s in batch}
            result_ids = {item["id"] for item in result}
            missing = required_ids - result_ids
            if missing:
                logger.warning(f"Attempt {attempt + 1}: missing IDs {missing}, response was: {raw[:200]}")
                last_error = ValueError(f"Missing IDs: {missing}")
                continue

            return result

        except Exception as e:
            last_error = e
            logger.warning(f"Attempt {attempt + 1}/{settings.MAX_RETRY} failed: {e}")
            if attempt < settings.MAX_RETRY - 1:
                await asyncio.sleep(1.0 * (attempt + 1))

    raise last_error or RuntimeError("Translation failed after all retries")
