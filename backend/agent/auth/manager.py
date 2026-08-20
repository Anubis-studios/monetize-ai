"""
Authentication System — JWT-based
Supports signup, login, logout, password reset
"""

import os
import hashlib
import secrets
import time
from typing import Optional, Dict, Any
from datetime import datetime, timedelta
import jwt

# Secret key for JWT (change in production!)
JWT_SECRET = os.getenv("JWT_SECRET", secrets.token_hex(32))
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = 24

class User:
    def __init__(self, email: str, password_hash: str, name: str = "", id: str = None):
        self.id = id or secrets.token_hex(16)
        self.email = email
        self.password_hash = password_hash
        self.name = name or email.split("@")[0]
        self.created_at = time.time()
        self.last_login = time.time()
        self.is_active = True
        self.plan = "free"  # free, pro, enterprise
        self.businesses_created = 0
        self.total_earnings = 0.0

    def to_dict(self) -> Dict[str, Any]:
        return {
            "id": self.id,
            "email": self.email,
            "name": self.name,
            "created_at": self.created_at,
            "last_login": self.last_login,
            "is_active": self.is_active,
            "plan": self.plan,
            "businesses_created": self.businesses_created,
            "total_earnings": self.total_earnings
        }

class AuthManager:
    """Manages users, sessions, and JWT tokens"""

    def __init__(self):
        self.users: Dict[str, User] = {}  # email -> User
        self.sessions: Dict[str, str] = {}  # token -> email
        self._load_demo_user()

    def _load_demo_user(self):
        """Create a demo user for testing"""
        demo = User(
            email="demo@monetizeai.com",
            password_hash=self._hash_password("demo123"),
            name="Demo User"
        )
        self.users[demo.email] = demo

    def _hash_password(self, password: str) -> str:
        """Hash password with salt"""
        salt = secrets.token_hex(16)
        hash_obj = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
        return f"{salt}${hash_obj.hex()}"

    def _verify_password(self, password: str, stored: str) -> bool:
        """Verify password against stored hash"""
        try:
            salt, hash_val = stored.split("$")
            hash_obj = hashlib.pbkdf2_hmac('sha256', password.encode(), salt.encode(), 100000)
            return hash_obj.hex() == hash_val
        except:
            return False

    def _create_token(self, email: str) -> str:
        """Create JWT token"""
        payload = {
            "sub": email,
            "iat": datetime.utcnow(),
            "exp": datetime.utcnow() + timedelta(hours=JWT_EXPIRE_HOURS),
            "jti": secrets.token_hex(16)
        }
        token = jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)
        self.sessions[token] = email
        return token

    def _verify_token(self, token: str) -> Optional[str]:
        """Verify JWT token and return email"""
        try:
            payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
            email = payload.get("sub")
            if email in self.users and self.users[email].is_active:
                return email
        except jwt.ExpiredSignatureError:
            return None
        except jwt.InvalidTokenError:
            return None
        return None

    def signup(self, email: str, password: str, name: str = "") -> Dict[str, Any]:
        """Register new user"""
        if email in self.users:
            return {"success": False, "error": "Email already registered"}

        if len(password) < 6:
            return {"success": False, "error": "Password must be at least 6 characters"}

        user = User(
            email=email,
            password_hash=self._hash_password(password),
            name=name
        )
        self.users[email] = user

        token = self._create_token(email)
        return {
            "success": True,
            "token": token,
            "user": user.to_dict()
        }

    def login(self, email: str, password: str) -> Dict[str, Any]:
        """Authenticate user"""
        if email not in self.users:
            return {"success": False, "error": "Invalid email or password"}

        user = self.users[email]
        if not self._verify_password(password, user.password_hash):
            return {"success": False, "error": "Invalid email or password"}

        user.last_login = time.time()
        token = self._create_token(email)

        return {
            "success": True,
            "token": token,
            "user": user.to_dict()
        }

    def logout(self, token: str) -> Dict[str, Any]:
        """Invalidate token"""
        if token in self.sessions:
            del self.sessions[token]
        return {"success": True}

    def get_user(self, token: str) -> Optional[User]:
        """Get user from token"""
        email = self._verify_token(token)
        if email:
            return self.users.get(email)
        return None

    def update_profile(self, token: str, name: str = None, plan: str = None) -> Dict[str, Any]:
        """Update user profile"""
        user = self.get_user(token)
        if not user:
            return {"success": False, "error": "Invalid token"}

        if name:
            user.name = name
        if plan:
            user.plan = plan

        return {"success": True, "user": user.to_dict()}

    def list_users(self) -> list:
        """List all users (admin)"""
        return [u.to_dict() for u in self.users.values()]

# Global instance
auth_manager = AuthManager()
