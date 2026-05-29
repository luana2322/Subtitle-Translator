import asyncio
import json
import logging
from typing import AsyncGenerator

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import StreamingResponse, FileResponse
from starlette.background import BackgroundTask

from app.core.config import settings, SOURCE_LANGUAGE_MAP, TARGET_LANGUAGE_MAP, LANGUAGE_NAMES
from app.schemas.subtitle_schema import (
    UploadResponse,
    TranslateRequest,
    TranslateResponse,
    JobStatusResponse,
)
from app.services.subtitle_service import create_job_from_upload, get_job, get_export_path, delete_job, save_export
from app.services.translation_service import translation_manager
from app.services.ollama_service import discover_models

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/api/subtitles/upload", response_model=UploadResponse)
async def upload_subtitle(
    file: UploadFile = File(...),
    source_language: str = Form(...),
):
    if not file.filename or not file.filename.lower().endswith(".srt"):
        raise HTTPException(status_code=400, detail="Only .srt files are supported")

    if source_language not in SOURCE_LANGUAGE_MAP:
        raise HTTPException(status_code=400, detail=f"Unsupported source language: {source_language}")

    contents = await file.read()
    if len(contents) > settings.MAX_FILE_SIZE:
        raise HTTPException(status_code=400, detail="File too large (max 50MB)")

    job = await create_job_from_upload(contents, file.filename, source_language)

    return UploadResponse(
        job_id=job.job_id,
        filename=job.filename,
        total_subtitles=job.total,
        source_language=source_language,
    )


@router.post("/api/subtitles/translate", response_model=TranslateResponse)
async def translate_subtitle(req: TranslateRequest):
    job = get_job(req.job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    target_code = TARGET_LANGUAGE_MAP.get(req.target_language)
    if not target_code:
        raise HTTPException(status_code=400, detail=f"Unsupported target language: {req.target_language}")

    try:
        await translation_manager.start_translation(
            req.job_id,
            req.model,
            req.target_language,
            req.custom_prompt,
        )
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

    return TranslateResponse(
        job_id=req.job_id,
        status="processing",
        stream_url=f"/api/jobs/{req.job_id}/stream",
    )


@router.get("/api/jobs/{job_id}/stream")
async def stream_progress(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    queue = translation_manager.get_queue(job_id)

    async def event_generator() -> AsyncGenerator[str, None]:
        try:
            while True:
                data = await queue.get()
                if data is None:
                    break
                event_data = json.loads(data)
                event_type = event_data.get("event", "progress")
                yield f"event: {event_type}\ndata: {data}\n\n"
        except asyncio.CancelledError:
            pass
        finally:
            if job_id in translation_manager._queues:
                translation_manager._queues.pop(job_id, None)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.get("/api/jobs/{job_id}", response_model=JobStatusResponse)
async def get_job_status(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return JobStatusResponse(
        job_id=job.job_id,
        filename=job.filename,
        source_language=job.source_language,
        target_language=job.target_language,
        model=job.model,
        total=job.total,
        translated=job.translated,
        status=job.status,
        error=job.error,
    )


@router.get("/api/subtitles/download/{job_id}")
async def download_subtitle(job_id: str, fmt: str = "srt"):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.status != "completed":
        raise HTTPException(status_code=400, detail="Translation not completed yet")

    ext = fmt if fmt in ("srt", "csv") else "srt"
    filepath = get_export_path(job_id, ext)
    import os
    if not os.path.exists(filepath):
        save_export(job)

    media_type = "text/plain; charset=utf-8" if ext == "srt" else "text/csv; charset=utf-8"
    basename = job.filename.replace(".srt", "")
    download_name = f"{basename}_translated.{ext}"

    return FileResponse(
        filepath,
        media_type=media_type,
        headers={"Content-Disposition": f'attachment; filename="{download_name}"'},
    )


@router.get("/api/models")
async def list_models():
    models = await discover_models()
    return {"models": models}


@router.delete("/api/jobs/{job_id}")
async def remove_job(job_id: str):
    translation_manager.cancel_translation(job_id)
    deleted = delete_job(job_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"status": "deleted"}


@router.get("/api/subtitles/{job_id}")
async def get_subtitles(job_id: str):
    job = get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return {
        "subtitles": [
            {
                "id": s.id,
                "start": s.start,
                "end": s.end,
                "text": s.text,
                "translation": s.translation,
            }
            for s in job.subtitles
        ]
    }
