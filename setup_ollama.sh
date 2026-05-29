#!/bin/bash
# Setup script for Ollama + Subtitle Translator
set -e

echo "=== Subtitle Translator - Ollama Setup ==="
echo ""

# Check if Ollama is installed
if command -v ollama &> /dev/null; then
    echo "✓ Ollama is installed"
else
    echo "Installing Ollama..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        echo "Visit https://ollama.com/download to install Ollama for macOS"
        echo "Or run: brew install ollama"
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        curl -fsSL https://ollama.com/install.sh | sh
    fi
    echo ""
    echo "After installation, run: ollama pull qwen3:14b"
    exit 0
fi

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags &> /dev/null; then
    echo "✓ Ollama is running"
else
    echo "Starting Ollama..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        open -g /Applications/Ollama.app 2>/dev/null || ollama serve &
    else
        ollama serve &
    fi
    sleep 3
fi

# Pull model
MODEL="qwen3:14b"
echo ""
echo "Pulling model: $MODEL"
echo "This may take a few minutes..."
ollama pull "$MODEL"

echo ""
echo "✓ Setup complete!"
echo "Model $MODEL is ready"
echo ""
echo "To start the translator:"
echo "  cd backend && python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8080"
echo "  cd frontend && npm run dev"
