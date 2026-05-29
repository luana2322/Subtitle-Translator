import os
import uuid
from typing import List, Optional

import aiofiles
from app.core.config import settings
from app.models.job import TranslationJob, SubtitleItem, jobs
from app.utils.srt_handler import parse_srt, export_srt, export_csv


async def create_job_from_upload(
    file_bytes: bytes,
    filename: str,
    source_language: str,
) -> TranslationJob:
    job_id = str(uuid.uuid4())
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.EXPORT_DIR, exist_ok=True)

    filepath = os.path.join(settings.UPLOAD_DIR, f"{job_id}.srt")
    async with aiofiles.open(filepath, "wb") as f:
        await f.write(file_bytes)

    items = parse_srt(filepath)

    job = TranslationJob(
        job_id=job_id,
        filename=filename,
        source_language=source_language,
        total=len(items),
        subtitles=items,
    )
    jobs[job_id] = job
    return job


def get_job(job_id: str) -> Optional[TranslationJob]:
    return jobs.get(job_id)


def get_job_subtitles(job_id: str) -> List[SubtitleItem]:
    job = jobs.get(job_id)
    if not job:
        return []
    return job.subtitles


def get_export_path(job_id: str, fmt: str = "srt") -> str:
    return os.path.join(settings.EXPORT_DIR, f"{job_id}.{fmt}")


def save_export(job: TranslationJob) -> str:
    srt_path = get_export_path(job.job_id, "srt")
    export_srt(job.subtitles, srt_path)

    csv_path = get_export_path(job.job_id, "csv")
    export_csv(job.subtitles, csv_path)

    return srt_path


def delete_job(job_id: str) -> bool:
    if job_id not in jobs:
        return False
    del jobs[job_id]

    for ext in ["srt", "csv"]:
        path = os.path.join(settings.UPLOAD_DIR, f"{job_id}.{ext}")
        if os.path.exists(path):
            os.remove(path)
        path = os.path.join(settings.EXPORT_DIR, f"{job_id}.{ext}")
        if os.path.exists(path):
            os.remove(path)
    return True
