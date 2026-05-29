from pydantic import BaseModel
from typing import Optional, List


class UploadResponse(BaseModel):
    job_id: str
    filename: str
    total_subtitles: int
    source_language: str


class TranslateRequest(BaseModel):
    job_id: str
    model: str
    target_language: str
    custom_prompt: Optional[str] = None


class TranslateResponse(BaseModel):
    job_id: str
    status: str
    stream_url: str


class ProgressData(BaseModel):
    translated: int
    total: int
    percent: int


class JobStatusResponse(BaseModel):
    job_id: str
    filename: str
    source_language: str
    target_language: Optional[str] = None
    model: Optional[str] = None
    total: int
    translated: int
    status: str
    error: Optional[str] = None


class SubtitleSchema(BaseModel):
    id: int
    start: str
    end: str
    text: str
    translation: Optional[str] = None
