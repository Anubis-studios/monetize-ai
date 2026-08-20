#!/bin/bash

echo "🚀 Starting MonetizeAI — The Ultimate Self-Learning Agent"
echo "=========================================================="

# Check if Docker is available
if command -v docker-compose &> /dev/null; then
    echo "📦 Starting with Docker Compose..."
    docker-compose up --build
elif command -v docker &> /dev/null; then
    echo "📦 Starting with Docker..."
    docker build -t monetizeai-backend ./backend
    docker build -t monetizeai-frontend ./frontend
    docker run -d -p 8000:8000 monetizeai-backend
    docker run -d -p 3000:80 monetizeai-frontend
else
    echo "⚠️  Docker not found. Starting in local mode..."
    echo ""
    echo "Starting backend..."
    cd backend
    python -m venv venv 2>/dev/null || true
    source venv/bin/activate 2>/dev/null || . venv/Scripts/activate 2>/dev/null
    pip install -r requirements.txt
    uvicorn main:app --host 0.0.0.0 --port 8000 &
    BACKEND_PID=$!
    cd ..

    echo "Starting frontend..."
    cd frontend
    npm install
    npm run dev &
    FRONTEND_PID=$!
    cd ..

    echo ""
    echo "✅ Services started!"
    echo "   Backend:  http://localhost:8000"
    echo "   Frontend: http://localhost:3000"
    echo ""
    echo "Press Ctrl+C to stop all services"

    trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
    wait
fi
