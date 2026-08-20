from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Dict, List, Optional, Any
import asyncio
import json
import time
import uuid
import os
from datetime import datetime

from agent.core.agent import UltimateAgent, BusinessType

app = FastAPI(
    title="MonetizeAI API",
    description="The Ultimate Self-Learning Agent API",
    version="2.0.0"
)

# CORS — allow all origins for now (update for production)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global agent instance
agent = UltimateAgent("MonetizeAI-Pro")
agent_task = None

# WebSocket connection manager
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass

manager = ConnectionManager()

# Pydantic models
class BusinessCreate(BaseModel):
    name: str
    business_type: str

class TaskExecute(BaseModel):
    business_id: str
    task_type: str
    params: Optional[Dict] = None

class ContentGenerate(BaseModel):
    content_type: str
    topic: str
    params: Optional[Dict] = None

class ChatMessage(BaseModel):
    message: str
    context: Optional[Dict] = None

# ============ API ROUTES ============

@app.get("/api")
async def api_root():
    return {
        "name": "MonetizeAI",
        "version": "2.0.0",
        "status": agent.status,
        "message": "The Ultimate Self-Learning Agent is ready."
    }

@app.get("/api/status")
async def get_status():
    return agent.get_status()

@app.post("/api/business/create")
async def create_business(data: BusinessCreate):
    try:
        biz_type = BusinessType(data.business_type)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid business type")

    business = agent.create_business(data.name, biz_type)
    return {
        "success": True,
        "business": {
            "id": business.id,
            "name": business.name,
            "type": business.type.value,
            "status": business.status
        }
    }

@app.get("/api/businesses")
async def get_businesses():
    return {
        "businesses": [
            {
                "id": bid,
                "name": b.name,
                "type": b.type.value,
                "status": b.status,
                "revenue": round(b.revenue, 2),
                "profit": round(b.profit, 2),
                "automation": round(b.automation_level, 2),
                "roi": round(b.roi, 2)
            }
            for bid, b in agent.businesses.items()
        ]
    }

@app.post("/api/task/execute")
async def execute_task(data: TaskExecute):
    result = agent.execute_task(data.business_id, data.task_type, data.params or {})
    return {"success": True, "result": result}

@app.post("/api/content/generate")
async def generate_content(data: ContentGenerate):
    result = agent.generate_content(data.content_type, data.topic, data.params or {})
    return {"success": True, "result": result}

@app.get("/api/memory/recall")
async def recall_memory(query: str, limit: int = 10):
    memories = agent.memory.recall(query, limit)
    return {
        "memories": [
            {
                "id": m.id,
                "category": m.category,
                "content": m.content,
                "importance": m.importance,
                "access_count": m.access_count,
                "timestamp": m.timestamp
            }
            for m in memories
        ]
    }

@app.get("/api/skills")
async def get_skills():
    return {
        "skills": {
            name: {
                "level": skill.level.name,
                "experience": round(skill.experience, 2),
                "max_experience": round(skill.max_experience, 2),
                "capabilities": skill.capabilities
            }
            for name, skill in agent.skills.items()
        }
    }

@app.get("/api/insights")
async def get_insights():
    return {
        "insights": agent.awareness.analyze_performance(),
        "suggestions": agent.awareness.suggest_actions()
    }

@app.post("/api/agent/start")
async def start_agent(background_tasks: BackgroundTasks):
    global agent_task
    if agent.status == "running":
        return {"success": False, "message": "Agent already running"}

    agent_task = asyncio.create_task(agent.run())
    return {"success": True, "message": "Agent started"}

@app.post("/api/agent/stop")
async def stop_agent():
    agent.stop()
    return {"success": True, "message": "Agent stopped"}

@app.post("/api/chat")
async def chat(data: ChatMessage):
    agent.memory.store({
        "role": "user",
        "message": data.message,
        "context": data.context
    }, category="conversation", importance=0.7)

    responses = {
        "hello": f"Greetings! I am {agent.name}, Level {agent.level.name}. How can I help you build wealth today?",
        "status": f"Current status: {agent.status}. Total experience: {agent.total_experience:.0f}. Awareness: {agent.awareness.awareness_level:.1%}",
        "money": f"I've generated ${sum(b.profit for b in agent.businesses.values()):.2f} in profit so far. Want me to start a new revenue stream?",
        "help": "I can: create businesses, execute tasks, generate content, analyze markets, automate workflows, and learn continuously. What would you like to do?",
        "learn": f"I'm constantly learning. Current skill average: {sum(s.level.value for s in agent.skills.values())/len(agent.skills):.1f}/7. I'm evolving toward GOD mode."
    }

    msg_lower = data.message.lower()
    response_text = responses.get("help")

    for key, resp in responses.items():
        if key in msg_lower:
            response_text = resp
            break

    agent.memory.store({
        "role": "agent",
        "message": response_text
    }, category="conversation", importance=0.6)

    return {
        "success": True,
        "response": response_text,
        "agent_level": agent.level.name,
        "awareness": round(agent.awareness.awareness_level, 3)
    }

# ============ WEBSOCKET ============

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        await websocket.send_json({
            "type": "connected",
            "agent": agent.name,
            "level": agent.level.name
        })

        while True:
            data = await websocket.receive_json()

            if data.get("action") == "get_status":
                await websocket.send_json({
                    "type": "status",
                    "data": agent.get_status()
                })

            elif data.get("action") == "execute_task":
                result = agent.execute_task(
                    data["business_id"],
                    data["task_type"],
                    data.get("params", {})
                )
                await websocket.send_json({
                    "type": "task_result",
                    "data": result
                })

            elif data.get("action") == "chat":
                await websocket.send_json({
                    "type": "chat_response",
                    "data": {"response": f"Processing: {data['message']}"}
                })

    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ============ STATIC FILES ============
# Serve built frontend (landing page + agent app)
static_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

@app.get("/{full_path:path}")
async def catch_all(full_path: str):
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Frontend not built. Run npm run build in frontend/"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
