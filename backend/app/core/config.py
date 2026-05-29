from pydantic_settings import BaseSettings
import os


class Settings(BaseSettings):
    MAX_FILE_SIZE: int = 50 * 1024 * 1024
    BATCH_SIZE: int = 50
    MAX_RETRY: int = 3
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    UPLOAD_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
    EXPORT_DIR: str = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "exports")
    CONCURRENT_BATCHES: int = 5

    class Config:
        env_file = ".env"


settings = Settings()

SOURCE_LANGUAGE_MAP = {
    "English": "en",
    "Chinese": "zh",
    "Vietnamese": "vi",
}

TARGET_LANGUAGE_MAP = {
    "English": "en",
    "Vietnamese": "vi",
    "Chinese": "zh",
    "Japanese": "ja",
    "Korean": "ko",
    "French": "fr",
    "German": "de",
    "Spanish": "es",
    "Thai": "th",
    "Indonesian": "id",
}

LANGUAGE_NAMES = {
    "en": "English",
    "vi": "Vietnamese",
    "zh": "Chinese",
    "ja": "Japanese",
    "ko": "Korean",
    "fr": "French",
    "de": "German",
    "es": "Spanish",
    "th": "Thai",
    "id": "Indonesian",
}
