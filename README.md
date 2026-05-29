# Subtitle Translator

Translate `.srt` subtitle files using local AI models via [Ollama](https://ollama.com).

![Tech Stack](https://img.shields.io/badge/FastAPI-009688?style=flat&logo=fastapi&logoColor=white)
![Tech Stack](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Tech Stack](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Tech Stack](https://img.shields.io/badge/Ollama-000000?style=flat&logo=ollama&logoColor=white)

---

## Features

- **Upload** `.srt` files (max 50MB) with source language selection (English, Chinese, Vietnamese)
- **Translate** to 9 target languages via local Ollama models
- **Batch processing** (50 subtitles/batch, 5 concurrent) for performance
- **Real-time progress** via SSE
- **Edit translations** manually before export
- **Export** as `.srt` (ready-to-use) or `.csv` (for Excel/Google Sheets)
- **Custom prompt** support for advanced users
- **Dark mode** UI with Shadcn UI components

---

## Quick Start

### Prerequisites

- Python 3.12+, Node.js 22+, [Ollama](https://ollama.com)

### Quick Start

```bash
# 1. Install & start Ollama
curl -fsSL https://ollama.com/install.sh | sh
ollama pull qwen3:14b

# 2. Start backend
cd backend
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8080

# 3. Start frontend (new terminal)
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173**.

---

## Usage

### 1. Upload

1. Select **Source Language** (English / Chinese / Vietnamese)
2. Drop or click to select an `.srt` file
3. Click **Upload & Preview**

### 2. Configure Translation

1. Choose **Target Language**
2. Select **Model** (auto-discovered from Ollama)
3. Optionally expand **Advanced Settings** to write a custom prompt
4. Click **Translate**

### 3. Monitor Progress

- Real-time progress bar shows translated / total subtitles + percentage
- Each batch of 50 subtitles is processed concurrently (5 at a time)
- On failure, the original text is preserved as fallback

### 4. Review & Export

- Edit any translation inline by clicking the pencil icon
- Download as **`.srt`** (for media players) or **`.csv`** (for spreadsheet editing)

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/subtitles/upload` | Upload `.srt` file |
| `POST` | `/api/subtitles/translate` | Start translation |
| `GET` | `/api/jobs/{id}` | Get job status |
| `GET` | `/api/jobs/{id}/stream` | SSE progress stream |
| `GET` | `/api/subtitles/download/{id}?fmt=srt` | Download translated SRT |
| `GET` | `/api/subtitles/download/{id}?fmt=csv` | Download translations as CSV |
| `GET` | `/api/models` | List available Ollama models |
| `GET` | `/api/subtitles/{id}` | Get subtitle list with translations |
| `DELETE` | `/api/jobs/{id}` | Delete a job |

---

## Models

| Model | Size | Recommended for |
|-------|------|----------------|
| `qwen3:14b` | 14B | Best quality, requires ~16GB RAM |
| `qwen3:8b` | 8B | Good balance of speed & quality |
| `gemma3:12b` | 12B | Google's latest, requires ~14GB RAM |

Pull additional models:

```bash
ollama pull qwen3:8b
ollama pull gemma3:12b
```

---

## Project Structure

```
subtitle-translator/
├── backend/
│   ├── app/
│   │   ├── controllers/     # FastAPI route handlers
│   │   ├── services/        # Business logic (translation, file ops)
│   │   ├── schemas/         # Pydantic request/response models
│   │   ├── models/          # Job dataclass
│   │   ├── utils/           # SRT parser, JSON repair
│   │   ├── core/            # Config, dependencies
│   │   └── main.py          # FastAPI application
│   ├── uploads/             # Uploaded files (gitignored)
│   ├── exports/             # Translated files (gitignored)
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── pages/           # HomePage (main orchestrator)
│   │   ├── components/      # UI components
│   │   ├── hooks/           # SSE hook
│   │   ├── services/        # API client
│   │   └── types/           # TypeScript interfaces
│   └── package.json
│
└── README.md
```

---

## Architecture

```
Browser ──HTTP──> Vite Dev Server ──proxy /api──> FastAPI ──HTTP──> Ollama API
                                                    │
                                                    ▼
                                              localhost:11434
```

- **SSE** for real-time progress updates
- **Batch = 50** subtitles per request
- **Semaphore = 5** concurrent requests
- **3 retries** with exponential backoff
- **JSON repair** handles LLM output quirks
- **Fallback** preserves original text on failure

---

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama API endpoint |
| `MAX_FILE_SIZE` | `52428800` | Max upload size (bytes) |
| `BATCH_SIZE` | `50` | Subtitles per translation batch |
| `MAX_RETRY` | `3` | Max retries per batch |
| `CONCURRENT_BATCHES` | `5` | Max concurrent Ollama requests |

---

## FAQ

**Q: Why use batch translation instead of translating one by one?**

Batch translation (50 at a time) gives the model more context, leading to more consistent translations (character names, tone, terminology) while being faster and reducing API overhead.

**Q: Can I use a different Ollama model?**

Yes! The model list is auto-discovered from Ollama. Any model that supports text generation will work, though translation-specific models perform best.

**Q: How large of a file can I translate?**

Tested with 10,000+ subtitles. The UI paginates at 50 items per page, and batch processing handles any size.

**Q: Does this work on Windows/Mac/Linux?**

Works on Mac/Linux; Windows users should use WSL2.

---

## License

MIT
