from dataclasses import dataclass, field
from typing import Optional, List


@dataclass
class SubtitleItem:
    id: int
    start: str
    end: str
    text: str
    translation: Optional[str] = None


@dataclass
class TranslationJob:
    job_id: str
    filename: str
    source_language: str
    target_language: Optional[str] = None
    model: Optional[str] = None
    total: int = 0
    translated: int = 0
    status: str = "pending"
    subtitles: List[SubtitleItem] = field(default_factory=list)
    custom_prompt: Optional[str] = None
    error: Optional[str] = None


jobs: dict = {}
