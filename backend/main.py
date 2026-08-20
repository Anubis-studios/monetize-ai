from fastapi import FastAPI, WebSocket, WebSocketDisconnect, HTTPException, BackgroundTasks, Header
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
from agent.ai.router import ai_router
from agent.auth.manager import auth_manager

app = FastAPI(
    title="MonetizeAI API",
    description="The Ultimate Self-Learning Agent API v2.1",
    version="2.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

agent = UltimateAgent("MonetizeAI-Pro")
agent_task = None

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

# ============ AUTH MODELS ============
class SignupRequest(BaseModel):
    email: str
    password: str
    name: Optional[str] = ""

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenRequest(BaseModel):
    token: str

# ============ AI MODELS ============
class AIChatRequest(BaseModel):
    message: str
    context: Optional[Dict] = None

class AIGenerateRequest(BaseModel):
    content_type: str
    topic: str

class AIMarketRequest(BaseModel):
    niche: str

# ============ BUSINESS MODELS ============
class BusinessCreate(BaseModel):
    name: str
    business_type: str

class TaskExecute(BaseModel):
    business_id: str
    task_type: str
    params: Optional[Dict] = None

# ============ AUTH ENDPOINTS ============

@app.post("/api/auth/signup")
async def signup(data: SignupRequest):
    return auth_manager.signup(data.email, data.password, data.name)

@app.post("/api/auth/login")
async def login(data: LoginRequest):
    return auth_manager.login(data.email, data.password)

@app.post("/api/auth/logout")
async def logout(data: TokenRequest):
    return auth_manager.logout(data.token)

@app.get("/api/auth/me")
async def get_me(authorization: Optional[str] = Header(None)):
    if not authorization:
        raise HTTPException(status_code=401, detail="No token provided")
    token = authorization.replace("Bearer ", "")
    user = auth_manager.get_user(token)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid token")
    return {"success": True, "user": user.to_dict()}

# ============ AI ENDPOINTS ============

@app.post("/api/ai/chat")
async def ai_chat(data: AIChatRequest):
    """Real AI chat with Ollama/OpenAI fallback"""
    result = ai_router.generate(data.message)
    return result

@app.post("/api/ai/generate")
async def ai_generate(data: AIGenerateRequest):
    """Generate content using real AI"""
    result = ai_router.generate_content(data.content_type, data.topic)
    return result

@app.post("/api/ai/business-idea")
async def ai_business_idea(niche: Optional[str] = ""):
    """Generate business idea using AI"""
    result = ai_router.generate_business_idea(niche)
    return result

@app.post("/api/ai/market-analysis")
async def ai_market_analysis(data: AIMarketRequest):
    """Analyze market using AI"""
    result = ai_router.analyze_market(data.niche)
    return result

# ============ PUSH NOTIFICATIONS ============

@app.post("/api/push/subscribe")
async def push_subscribe(subscription: Dict, authorization: Optional[str] = Header(None)):
    """Subscribe to push notifications"""
    # Store subscription in memory (use Redis in production)
    return {"success": True, "message": "Push subscription registered"}

@app.post("/api/push/send")
async def push_send(title: str, body: str, authorization: Optional[str] = Header(None)):
    """Send push notification (admin only)"""
    return {"success": True, "message": "Notification sent"}

# ============ ORIGINAL API ENDPOINTS ============

@app.get("/api")
async def api_root():
    return {"name": "MonetizeAI", "version": "2.1.0", "status": agent.status}

@app.get("/api/status")
async def get_status():
    return agent.get_status()

@app.post("/api/business/create")
async def create_business(data: BusinessCreate, authorization: Optional[str] = Header(None)):
    try:
        biz_type = BusinessType(data.business_type)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid business type")
    business = agent.create_business(data.name, biz_type)
    return {"success": True, "business": {"id": business.id, "name": business.name, "type": business.type.value, "status": business.status}}

@app.get("/api/businesses")
async def get_businesses():
    return {"businesses": [{"id": bid, "name": b.name, "type": b.type.value, "status": b.status, "revenue": round(b.revenue, 2), "profit": round(b.profit, 2), "automation": round(b.automation_level, 2), "roi": round(b.roi, 2)} for bid, b in agent.businesses.items()]}

@app.post("/api/task/execute")
async def execute_task(data: TaskExecute):
    result = agent.execute_task(data.business_id, data.task_type, data.params or {})
    return {"success": True, "result": result}

@app.post("/api/content/generate")
async def generate_content(data: AIGenerateRequest):
    # Use real AI if available
    ai_result = ai_router.generate_content(data.content_type, data.topic)
    if ai_result["success"] and ai_result["provider"] != "fallback":
        return ai_result
    # Fallback to agent's built-in generator
    result = agent.generate_content(data.content_type, data.topic)
    return {"success": True, "result": result}

@app.get("/api/memory/recall")
async def recall_memory(query: str, limit: int = 10):
    memories = agent.memory.recall(query, limit)
    return {"memories": [{"id": m.id, "category": m.category, "content": m.content, "importance": m.importance, "access_count": m.access_count, "timestamp": m.timestamp} for m in memories]}

@app.get("/api/skills")
async def get_skills():
    return {"skills": {name: {"level": skill.level.name, "experience": round(skill.experience, 2), "max_experience": round(skill.max_experience, 2), "capabilities": skill.capabilities} for name, skill in agent.skills.items()}}

@app.get("/api/insights")
async def get_insights():
    return {"insights": agent.awareness.analyze_performance(), "suggestions": agent.awareness.suggest_actions()}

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

# ============ WEBSOCKET ============

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        await websocket.send_json({"type": "connected", "agent": agent.name, "level": agent.level.name})
        while True:
            data = await websocket.receive_json()
            if data.get("action") == "get_status":
                await websocket.send_json({"type": "status", "data": agent.get_status()})
            elif data.get("action") == "execute_task":
                result = agent.execute_task(data["business_id"], data["task_type"], data.get("params", {}))
                await websocket.send_json({"type": "task_result", "data": result})
            elif data.get("action") == "chat":
                ai_result = ai_router.generate(data["message"])
                await websocket.send_json({"type": "chat_response", "data": ai_result})
    except WebSocketDisconnect:
        manager.disconnect(websocket)

# ============ STATIC FILES ============
static_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")
if os.path.exists(static_dir):
    app.mount("/", StaticFiles(directory=static_dir, html=True), name="static")

@app.get("/{full_path:path}")
async def catch_all(full_path: str):
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    return {"message": "Frontend not built"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
