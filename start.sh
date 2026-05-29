#!/bin/bash
# Start both backend and frontend
set -e

echo "=== Starting Subtitle Translator ==="

# Check if Ollama is running
if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "✓ Ollama is running"
else
    echo "✗ Ollama is not running. Please start it first."
    echo "  ollama serve"
    exit 1
fi

# Start backend
echo "Starting backend on http://localhost:8080..."
cd "$(dirname "$0")/backend"
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload &
BACKEND_PID=$!

# Start frontend
echo "Starting frontend on http://localhost:5173..."
cd "$(dirname "$0")/frontend"
npm run dev &
FRONTEND_PID=$!

echo ""
echo "✓ Backend:  http://localhost:8080"
echo "✓ Frontend: http://localhost:5173"
echo ""

# Trap for cleanup
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

wait
