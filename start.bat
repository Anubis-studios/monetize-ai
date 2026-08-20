@echo off
echo Starting MonetizeAI — The Ultimate Self-Learning Agent
echo ======================================================

REM Check if Docker is available
docker-compose --version >nul 2>&1
if %errorlevel% == 0 (
    echo Starting with Docker Compose...
    docker-compose up --build
) else (
    echo Docker not found. Starting in local mode...
    echo.

    echo Starting backend...
    cd backend
    python -m venv venv
    call venv\Scripts\activate
    pip install -r requirements.txt
    start uvicorn main:app --host 0.0.0.0 --port 8000
    cd ..

    echo Starting frontend...
    cd frontend
    call npm install
    start npm run dev
    cd ..

    echo.
    echo Services started!
    echo Backend:  http://localhost:8000
    echo Frontend: http://localhost:3000
    pause
)
