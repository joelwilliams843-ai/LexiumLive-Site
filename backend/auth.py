"""Auth helpers — password hashing, JWT, seeding, dependencies."""
import os
import uuid
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from fastapi import HTTPException, Request, Depends

JWT_ALGORITHM = "HS256"
ACCESS_MIN = 60 * 12  # 12h — operations staff stay logged in during shift
REFRESH_DAYS = 7


def _secret() -> str:
    secret = os.environ.get("JWT_SECRET")
    if not secret:
        raise RuntimeError("JWT_SECRET not configured")
    return secret


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "role": role,
        "type": "access",
        "iat": now,
        "exp": now + timedelta(minutes=ACCESS_MIN),
    }
    return jwt.encode(payload, _secret(), algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "type": "refresh",
        "iat": now,
        "exp": now + timedelta(days=REFRESH_DAYS),
    }
    return jwt.encode(payload, _secret(), algorithm=JWT_ALGORITHM)


def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, _secret(), algorithms=[JWT_ALGORITHM])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")


def _extract_token(request: Request) -> str | None:
    # Cookie first
    token = request.cookies.get("access_token")
    if token:
        return token
    # Authorization header fallback
    auth = request.headers.get("Authorization", "")
    if auth.startswith("Bearer "):
        return auth[7:]
    return None


async def get_current_user(request: Request) -> dict:
    from server import db  # local import to avoid circular

    token = _extract_token(request)
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    payload = decode_token(token)
    if payload.get("type") != "access":
        raise HTTPException(status_code=401, detail="Invalid token type")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin privileges required")
    return user


async def seed_users(db) -> None:
    """Idempotently seed admin + staff users from env."""
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@lexiumlive.com").lower().strip()
    admin_pwd = os.environ.get("ADMIN_PASSWORD", "LexiumAdmin!2026")
    staff_email = os.environ.get("STAFF_EMAIL", "staff@lexiumlive.com").lower().strip()
    staff_pwd = os.environ.get("STAFF_PASSWORD", "LexiumStaff!2026")

    defaults = [
        {"email": admin_email, "password": admin_pwd, "name": "Lexium Admin", "role": "admin"},
        {"email": staff_email, "password": staff_pwd, "name": "Lexium Staff", "role": "staff"},
    ]
    for spec in defaults:
        existing = await db.users.find_one({"email": spec["email"]})
        now_iso = datetime.now(timezone.utc).isoformat()
        if existing is None:
            await db.users.insert_one({
                "id": str(uuid.uuid4()),
                "email": spec["email"],
                "password_hash": hash_password(spec["password"]),
                "name": spec["name"],
                "role": spec["role"],
                "created_at": now_iso,
                "active": True,
            })
        else:
            # Keep password hash in sync with env
            if not verify_password(spec["password"], existing.get("password_hash", "")):
                await db.users.update_one(
                    {"email": spec["email"]},
                    {"$set": {"password_hash": hash_password(spec["password"])}}
                )


async def ensure_indexes(db) -> None:
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.artists.create_index("id", unique=True)
    await db.events.create_index("id", unique=True)
    await db.contacts.create_index("id", unique=True)
    await db.documents.create_index("id", unique=True)
    await db.login_attempts.create_index("identifier")
