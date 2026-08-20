"""
AI Router — Real LLM Integration
Tries Ollama (free, local) first, falls back to OpenAI API
"""

import os
import json
import requests
from typing import Optional, Dict, Any, List

class AIRouter:
    """Routes AI requests to Ollama (free) or OpenAI (paid)"""

    def __init__(self):
        self.ollama_url = os.getenv("OLLAMA_URL", "http://localhost:11434")
        self.ollama_model = os.getenv("OLLAMA_MODEL", "llama3.2:3b")
        self.openai_key = os.getenv("OPENAI_API_KEY", "")
        self.openai_model = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
        self.preferred = os.getenv("AI_PROVIDER", "ollama")

    def _check_ollama(self) -> bool:
        """Check if Ollama is running locally"""
        try:
            resp = requests.get(f"{self.ollama_url}/api/tags", timeout=2)
            return resp.status_code == 200
        except:
            return False

    def _ollama_generate(self, prompt: str, system: str = "") -> str:
        """Generate using Ollama (completely free)"""
        payload = {
            "model": self.ollama_model,
            "prompt": prompt,
            "system": system or "You are MonetizeAI, a self-learning business automation agent. Help users build, automate, and scale revenue streams.",
            "stream": False,
            "options": {
                "temperature": 0.7,
                "num_predict": 500
            }
        }

        resp = requests.post(f"{self.ollama_url}/api/generate", json=payload, timeout=30)
        resp.raise_for_status()
        return resp.json().get("response", "")

    def _openai_generate(self, prompt: str, system: str = "") -> str:
        """Generate using OpenAI API"""
        if not self.openai_key:
            return "OpenAI API key not configured."

        headers = {
            "Authorization": f"Bearer {self.openai_key}",
            "Content-Type": "application/json"
        }

        payload = {
            "model": self.openai_model,
            "messages": [
                {"role": "system", "content": system or "You are MonetizeAI."},
                {"role": "user", "content": prompt}
            ],
            "temperature": 0.7,
            "max_tokens": 500
        }

        resp = requests.post("https://api.openai.com/v1/chat/completions", 
                            headers=headers, json=payload, timeout=30)
        resp.raise_for_status()
        return resp.json()["choices"][0]["message"]["content"]

    def generate(self, prompt: str, system: str = "") -> Dict[str, Any]:
        """Generate AI response with automatic fallback"""

        if self.preferred == "ollama" and self._check_ollama():
            try:
                response = self._ollama_generate(prompt, system)
                return {
                    "success": True,
                    "response": response,
                    "provider": "ollama",
                    "model": self.ollama_model,
                    "cost": 0.0
                }
            except Exception as e:
                print(f"Ollama failed: {e}")

        if self.openai_key:
            try:
                response = self._openai_generate(prompt, system)
                return {
                    "success": True,
                    "response": response,
                    "provider": "openai",
                    "model": self.openai_model,
                    "cost": 0.001
                }
            except Exception as e:
                return {
                    "success": False,
                    "error": str(e),
                    "response": "AI service unavailable."
                }

        return {
            "success": True,
            "response": self._rule_based_response(prompt),
            "provider": "fallback",
            "cost": 0.0
        }

    def _rule_based_response(self, prompt: str) -> str:
        p = prompt.lower()
        if any(w in p for w in ["hello", "hi"]):
            return "Hello! I'm MonetizeAI. What would you like to create today?"
        if any(w in p for w in ["business", "money", "earn"]):
            return "I can help launch revenue streams! Try creating a business from the Businesses tab."
        if any(w in p for w in ["skill", "level", "god"]):
            return "Keep completing tasks to level up: Novice → Apprentice → Adept → Expert → Master → Legend → God Mode."
        if any(w in p for w in ["content", "generate", "create"]):
            return "I generate websites, apps, articles, scripts, code, art, and more. Go to the Create tab!"
        return "Try: 1) Creating a business, 2) Generating content, or 3) Checking your skill tree."

    def generate_business_idea(self, niche: str = "") -> Dict[str, Any]:
        prompt = f"Generate a unique online business idea{f' in {niche}' if niche else ''}. Include: name, audience, revenue model, first 3 steps."
        return self.generate(prompt, "You create zero-cost, high-margin online business ideas.")

    def generate_content(self, content_type: str, topic: str) -> Dict[str, Any]:
        prompts = {
            "article": f"Write a 500-word SEO article about '{topic}'. Include headings, bullets, CTA.",
            "website": f"Create HTML/CSS/JS for a landing page about '{topic}'. Modern, responsive.",
            "ad_copy": f"Write 3 high-converting ads for '{topic}'. Headline, body, CTA.",
            "email_sequence": f"Write a 5-email nurture sequence for '{topic}'. Subject + body each.",
            "business_plan": f"1-page business plan for '{topic}': problem, solution, market, revenue, marketing, milestones.",
            "video_script": f"60-second viral video script about '{topic}'. Hook, story, CTA. Visual directions.",
            "code": f"Production-ready code for: {topic}. Comments, error handling, examples.",
        }
        prompt = prompts.get(content_type, f"Create {content_type} about '{topic}'.")
        return self.generate(prompt, "You are an expert content creator.")

    def analyze_market(self, niche: str) -> Dict[str, Any]:
        prompt = f"Analyze {niche} market: size, top 3 competitors, pricing, trends, 3 opportunities."
        return self.generate(prompt, "You are a market research analyst.")

ai_router = AIRouter()
