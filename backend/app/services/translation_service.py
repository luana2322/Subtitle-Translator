import asyncio
import json
import logging
from typing import Optional

from app.core.config import settings
from app.models.job import TranslationJob, jobs
from app.services.ollama_service import translate_batch
from app.services import subtitle_service

logger = logging.getLogger(__name__)


class TranslationManager:
    def __init__(self):
        self._queues: dict[str, asyncio.Queue] = {}
        self._tasks: dict[str, asyncio.Task] = {}

    def get_queue(self, job_id: str) -> asyncio.Queue:
        if job_id not in self._queues:
            self._queues[job_id] = asyncio.Queue()
        return self._queues[job_id]

    async def start_translation(
        self,
        job_id: str,
        model: str,
        target_language: str,
        custom_prompt: Optional[str] = None,
    ) -> str:
        job = jobs.get(job_id)
        if not job:
            raise ValueError(f"Job {job_id} not found")

        job.model = model
        job.target_language = target_language
        job.custom_prompt = custom_prompt
        job.status = "processing"
        job.translated = 0

        task = asyncio.create_task(self._run_translation(job))
        self._tasks[job_id] = task
        return job_id

    async def _run_translation(self, job: TranslationJob) -> None:
        queue = self.get_queue(job.job_id)
        subtitles = job.subtitles
        source_language = job.source_language
        target_language = job.target_language or "en"
        model = job.model or "qwen3:14b"
        custom_prompt = job.custom_prompt

        batches = [
            subtitles[i:i + settings.BATCH_SIZE]
            for i in range(0, len(subtitles), settings.BATCH_SIZE)
        ]

        semaphore = asyncio.Semaphore(settings.CONCURRENT_BATCHES)

        async def process_batch(batch):
            nonlocal job
            async with semaphore:
                try:
                    result = await translate_batch(
                        batch,
                        model,
                        source_language,
                        target_language,
                        custom_prompt,
                    )
                    translation_map = {item["id"]: item["translation"] for item in result}
                    for sub in job.subtitles:
                        if sub.id in translation_map:
                            sub.translation = translation_map[sub.id]

                    job.translated += len(batch)
                    pct = int(job.translated / job.total * 100)
                    await queue.put(json.dumps({
                        "event": "progress",
                        "translated": job.translated,
                        "total": job.total,
                        "percent": pct,
                    }))
                except Exception as e:
                    logger.error(f"Batch translation failed starting at ID {batch[0].id}: {e}")
                    for sub in batch:
                        sub.translation = sub.text
                    job.translated += len(batch)
                    pct = int(job.translated / job.total * 100)
                    await queue.put(json.dumps({
                        "event": "progress",
                        "translated": job.translated,
                        "total": job.total,
                        "percent": pct,
                    }))

        tasks = [process_batch(batch) for batch in batches]
        await asyncio.gather(*tasks)

        try:
            subtitle_service.save_export(job)
            job.status = "completed"
            await queue.put(json.dumps({
                "event": "complete",
                "job_id": job.job_id,
                "total": job.total,
            }))
        except Exception as e:
            job.status = "failed"
            job.error = str(e)
            await queue.put(json.dumps({
                "event": "error",
                "message": str(e),
            }))
        finally:
            await queue.put(None)

    def cancel_translation(self, job_id: str) -> None:
        if job_id in self._tasks:
            self._tasks[job_id].cancel()
            del self._tasks[job_id]
        if job_id in self._queues:
            del self._queues[job_id]


translation_manager = TranslationManager()
