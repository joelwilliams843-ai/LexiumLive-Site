from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from fastapi import FastAPI, APIRouter, HTTPException, Depends, Response, Request, UploadFile, File, Form, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import base64
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone

from auth import (
    hash_password, verify_password,
    create_access_token, create_refresh_token, decode_token,
    get_current_user, require_admin,
    seed_users, ensure_indexes,
)
from seed_data import seed_dashboard_data

# ------- DB -------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# ------- App -------
app = FastAPI(title="Lexium Live API")
api = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ==================================================================
#  Models
# ==================================================================
class ContactCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    company: Optional[str] = Field(default="", max_length=160)
    phone: Optional[str] = Field(default="", max_length=40)
    project_type: Optional[str] = Field(default="", max_length=80)
    budget: Optional[str] = Field(default="", max_length=80)
    event_date: Optional[str] = Field(default="", max_length=80)
    message: str = Field(..., min_length=1, max_length=4000)

class ContactSubmission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    company: Optional[str] = ""
    phone: Optional[str] = ""
    project_type: Optional[str] = ""
    budget: Optional[str] = ""
    event_date: Optional[str] = ""
    message: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=200)

class UserOut(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: EmailStr
    name: str
    role: str
    active: bool = True
    created_at: Optional[str] = None

class LoginResponse(BaseModel):
    user: UserOut
    access_token: str
    refresh_token: str

# Artist
class ArtistBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., min_length=1, max_length=160)
    agency: Optional[str] = Field(default="", max_length=160)
    agent_first_name: Optional[str] = Field(default="", max_length=80)
    agent_last_name: Optional[str] = Field(default="", max_length=80)
    agency_email: Optional[str] = Field(default="", max_length=160)
    agent_phone: Optional[str] = Field(default="", max_length=60)
    quote_min: Optional[int] = 0
    quote_max: Optional[int] = 0
    genre: Optional[str] = Field(default="", max_length=80)
    status: Optional[str] = Field(default="active", max_length=40)
    notes: Optional[str] = Field(default="", max_length=4000)

class Artist(ArtistBase):
    id: str
    created_at: str
    updated_at: str

# Event
class EventBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    title: str = Field(..., min_length=1, max_length=200)
    venue: Optional[str] = Field(default="", max_length=200)
    location: Optional[str] = Field(default="", max_length=160)
    date: Optional[str] = Field(default="", max_length=40)
    status: Optional[str] = Field(default="prospect", max_length=40)
    artists: Optional[List[str]] = Field(default_factory=list)
    promoter: Optional[str] = Field(default="", max_length=160)
    capacity: Optional[int] = 0
    ticket_price_min: Optional[int] = 0
    ticket_price_max: Optional[int] = 0
    notes: Optional[str] = Field(default="", max_length=4000)

class Event(EventBase):
    id: str
    created_at: str
    updated_at: str

# Contact (internal CRM)
class DirectoryContactBase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    type: str = Field(default="agency", max_length=40)  # agency / venue / promoter / manager
    name: str = Field(..., min_length=1, max_length=200)
    contact_person: Optional[str] = Field(default="", max_length=160)
    email: Optional[str] = Field(default="", max_length=160)
    phone: Optional[str] = Field(default="", max_length=60)
    location: Optional[str] = Field(default="", max_length=160)
    linked_artists: Optional[List[str]] = Field(default_factory=list)
    notes: Optional[str] = Field(default="", max_length=4000)

class DirectoryContact(DirectoryContactBase):
    id: str
    created_at: str
    updated_at: str


# ==================================================================
#  Utilities
# ==================================================================
def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _strip_id(doc: dict) -> dict:
    doc.pop("_id", None)
    return doc


# ==================================================================
#  Public endpoints
# ==================================================================
@api.get("/")
async def root():
    return {"message": "Lexium Live API", "status": "ok"}


@api.post("/contact", response_model=ContactSubmission, status_code=201)
async def create_contact_submission(submission: ContactCreate):
    obj = ContactSubmission(**submission.model_dump())
    doc = obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    doc['email'] = str(doc['email'])
    await db.contact_submissions.insert_one(doc)
    logger.info("Contact submission saved: %s <%s>", obj.name, obj.email)
    return obj


# ==================================================================
#  Auth
# ==================================================================
def _set_auth_cookies(response: Response, access: str, refresh: str) -> None:
    response.set_cookie("access_token", access, httponly=True, samesite="lax", secure=False, max_age=60*60*12, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, samesite="lax", secure=False, max_age=60*60*24*7, path="/")


@api.post("/auth/login", response_model=LoginResponse)
async def login(payload: LoginRequest, response: Response):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not user.get("active", True):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not verify_password(payload.password, user.get("password_hash", "")):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access = create_access_token(user["id"], user["email"], user["role"])
    refresh = create_refresh_token(user["id"])
    _set_auth_cookies(response, access, refresh)

    user_out = UserOut(
        id=user["id"],
        email=user["email"],
        name=user.get("name", ""),
        role=user.get("role", "staff"),
        active=user.get("active", True),
        created_at=user.get("created_at"),
    )
    return LoginResponse(user=user_out, access_token=access, refresh_token=refresh)


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api.get("/auth/me", response_model=UserOut)
async def me(user: dict = Depends(get_current_user)):
    return UserOut(**user)


@api.post("/auth/refresh")
async def refresh(request: Request, response: Response):
    token = request.cookies.get("refresh_token")
    if not token:
        raise HTTPException(status_code=401, detail="Missing refresh token")
    payload = decode_token(token)
    if payload.get("type") != "refresh":
        raise HTTPException(status_code=401, detail="Invalid token type")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    access = create_access_token(user["id"], user["email"], user["role"])
    response.set_cookie("access_token", access, httponly=True, samesite="lax", secure=False, max_age=60*60*12, path="/")
    return {"access_token": access}


# ==================================================================
#  Artists
# ==================================================================
@api.get("/artists", response_model=List[Artist])
async def list_artists(
    search: Optional[str] = None,
    status: Optional[str] = None,
    genre: Optional[str] = None,
    _user: dict = Depends(get_current_user),
):
    query: dict = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"agency": {"$regex": search, "$options": "i"}},
            {"genre": {"$regex": search, "$options": "i"}},
        ]
    if status:
        query["status"] = status
    if genre:
        query["genre"] = genre
    docs = await db.artists.find(query, {"_id": 0}).sort("name", 1).to_list(1000)
    return docs


@api.post("/artists", response_model=Artist, status_code=201)
async def create_artist(payload: ArtistBase, _user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc.update({"id": str(uuid.uuid4()), "created_at": _now_iso(), "updated_at": _now_iso()})
    await db.artists.insert_one(doc)
    return _strip_id(doc)


@api.get("/artists/{artist_id}", response_model=Artist)
async def get_artist(artist_id: str, _user: dict = Depends(get_current_user)):
    doc = await db.artists.find_one({"id": artist_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Artist not found")
    return doc


@api.put("/artists/{artist_id}", response_model=Artist)
async def update_artist(artist_id: str, payload: ArtistBase, _user: dict = Depends(get_current_user)):
    update = payload.model_dump()
    update["updated_at"] = _now_iso()
    result = await db.artists.find_one_and_update(
        {"id": artist_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    if not result:
        raise HTTPException(status_code=404, detail="Artist not found")
    return result


@api.delete("/artists/{artist_id}")
async def delete_artist(artist_id: str, _user: dict = Depends(get_current_user)):
    result = await db.artists.delete_one({"id": artist_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Artist not found")
    return {"ok": True}


# ==================================================================
#  Events
# ==================================================================
@api.get("/events", response_model=List[Event])
async def list_events(
    search: Optional[str] = None,
    status: Optional[str] = None,
    _user: dict = Depends(get_current_user),
):
    query: dict = {}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"venue": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}},
        ]
    if status:
        query["status"] = status
    docs = await db.events.find(query, {"_id": 0}).sort("date", 1).to_list(1000)
    return docs


@api.post("/events", response_model=Event, status_code=201)
async def create_event(payload: EventBase, _user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc.update({"id": str(uuid.uuid4()), "created_at": _now_iso(), "updated_at": _now_iso()})
    await db.events.insert_one(doc)
    return _strip_id(doc)


@api.get("/events/{event_id}", response_model=Event)
async def get_event(event_id: str, _user: dict = Depends(get_current_user)):
    doc = await db.events.find_one({"id": event_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Event not found")
    return doc


@api.put("/events/{event_id}", response_model=Event)
async def update_event(event_id: str, payload: EventBase, _user: dict = Depends(get_current_user)):
    update = payload.model_dump()
    update["updated_at"] = _now_iso()
    result = await db.events.find_one_and_update(
        {"id": event_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    if not result:
        raise HTTPException(status_code=404, detail="Event not found")
    return result


@api.delete("/events/{event_id}")
async def delete_event(event_id: str, _user: dict = Depends(get_current_user)):
    result = await db.events.delete_one({"id": event_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"ok": True}


# ==================================================================
#  Directory Contacts (CRM)
# ==================================================================
@api.get("/contacts", response_model=List[DirectoryContact])
async def list_contacts(
    search: Optional[str] = None,
    type: Optional[str] = None,
    _user: dict = Depends(get_current_user),
):
    query: dict = {}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"contact_person": {"$regex": search, "$options": "i"}},
            {"email": {"$regex": search, "$options": "i"}},
            {"location": {"$regex": search, "$options": "i"}},
        ]
    if type:
        query["type"] = type
    docs = await db.contacts.find(query, {"_id": 0}).sort("name", 1).to_list(1000)
    return docs


@api.post("/contacts", response_model=DirectoryContact, status_code=201)
async def create_directory_contact(payload: DirectoryContactBase, _user: dict = Depends(get_current_user)):
    doc = payload.model_dump()
    doc.update({"id": str(uuid.uuid4()), "created_at": _now_iso(), "updated_at": _now_iso()})
    await db.contacts.insert_one(doc)
    return _strip_id(doc)


@api.get("/contacts/{contact_id}", response_model=DirectoryContact)
async def get_directory_contact(contact_id: str, _user: dict = Depends(get_current_user)):
    doc = await db.contacts.find_one({"id": contact_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Contact not found")
    return doc


@api.put("/contacts/{contact_id}", response_model=DirectoryContact)
async def update_directory_contact(contact_id: str, payload: DirectoryContactBase, _user: dict = Depends(get_current_user)):
    update = payload.model_dump()
    update["updated_at"] = _now_iso()
    result = await db.contacts.find_one_and_update(
        {"id": contact_id}, {"$set": update}, return_document=True, projection={"_id": 0}
    )
    if not result:
        raise HTTPException(status_code=404, detail="Contact not found")
    return result


@api.delete("/contacts/{contact_id}")
async def delete_directory_contact(contact_id: str, _user: dict = Depends(get_current_user)):
    result = await db.contacts.delete_one({"id": contact_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Contact not found")
    return {"ok": True}


# ==================================================================
#  Documents (upload small files; stored base64 for MVP portability)
# ==================================================================
@api.get("/documents")
async def list_documents(
    artist_id: Optional[str] = None,
    event_id: Optional[str] = None,
    _user: dict = Depends(get_current_user),
):
    query: dict = {}
    if artist_id:
        query["artist_id"] = artist_id
    if event_id:
        query["event_id"] = event_id
    docs = await db.documents.find(query, {"_id": 0, "content_b64": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.post("/documents", status_code=201)
async def upload_document(
    file: UploadFile = File(...),
    kind: str = Form("document"),
    artist_id: Optional[str] = Form(None),
    event_id: Optional[str] = Form(None),
    label: Optional[str] = Form(""),
    _user: dict = Depends(get_current_user),
):
    content = await file.read()
    # 10 MB limit for MVP
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large (max 10MB)")
    doc = {
        "id": str(uuid.uuid4()),
        "filename": file.filename,
        "content_type": file.content_type or "application/octet-stream",
        "size": len(content),
        "kind": kind,  # rider / contract / document
        "artist_id": artist_id,
        "event_id": event_id,
        "label": label or file.filename,
        "content_b64": base64.b64encode(content).decode("utf-8"),
        "uploaded_by": _user.get("email"),
        "created_at": _now_iso(),
    }
    await db.documents.insert_one(doc)
    doc.pop("_id", None)
    doc.pop("content_b64", None)
    return doc


@api.get("/documents/{doc_id}/download")
async def download_document(doc_id: str, _user: dict = Depends(get_current_user)):
    from fastapi.responses import Response as FastResponse
    doc = await db.documents.find_one({"id": doc_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")
    content = base64.b64decode(doc["content_b64"])
    return FastResponse(
        content=content,
        media_type=doc.get("content_type", "application/octet-stream"),
        headers={"Content-Disposition": f'attachment; filename="{doc.get("filename", "download")}"'}
    )


@api.delete("/documents/{doc_id}")
async def delete_document(doc_id: str, _user: dict = Depends(get_current_user)):
    result = await db.documents.delete_one({"id": doc_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Document not found")
    return {"ok": True}


# ==================================================================
#  Overview / Reports
# ==================================================================
@api.get("/stats/overview")
async def stats_overview(_user: dict = Depends(get_current_user)):
    now = datetime.now(timezone.utc)
    iso_now = now.isoformat()

    total_artists = await db.artists.count_documents({})
    active_artists = await db.artists.count_documents({"status": "active"})
    total_events = await db.events.count_documents({})
    confirmed_events = await db.events.count_documents({"status": {"$in": ["confirmed", "contracted"]}})
    upcoming_events = await db.events.count_documents({"date": {"$gte": iso_now}})
    total_contacts = await db.contacts.count_documents({})
    total_documents = await db.documents.count_documents({})
    total_inquiries = await db.contact_submissions.count_documents({})

    # revenue potential (sum of quote_max across artists linked to upcoming events)
    pipeline = [
        {"$match": {"status": {"$in": ["confirmed", "contracted", "hold"]}}},
        {"$project": {"_id": 0, "capacity": 1, "ticket_price_max": 1}},
    ]
    revenue_potential = 0
    async for e in db.events.aggregate(pipeline):
        revenue_potential += int(e.get("capacity", 0)) * int(e.get("ticket_price_max", 0))

    upcoming = await db.events.find({"date": {"$gte": iso_now}}, {"_id": 0}).sort("date", 1).limit(5).to_list(5)
    recent_inquiries = await db.contact_submissions.find({}, {"_id": 0}).sort("created_at", -1).limit(5).to_list(5)
    for r in recent_inquiries:
        if isinstance(r.get("created_at"), datetime):
            r["created_at"] = r["created_at"].isoformat()

    return {
        "counts": {
            "total_artists": total_artists,
            "active_artists": active_artists,
            "total_events": total_events,
            "confirmed_events": confirmed_events,
            "upcoming_events": upcoming_events,
            "total_contacts": total_contacts,
            "total_documents": total_documents,
            "total_inquiries": total_inquiries,
        },
        "revenue_potential": revenue_potential,
        "upcoming": upcoming,
        "recent_inquiries": recent_inquiries,
    }


@api.get("/reports/events")
async def events_report(
    status: Optional[str] = None,
    _user: dict = Depends(get_current_user),
):
    query: dict = {}
    if status:
        query["status"] = status
    events = await db.events.find(query, {"_id": 0}).sort("date", 1).to_list(2000)
    return {"rows": events, "count": len(events)}


@api.get("/reports/artists")
async def artists_report(_user: dict = Depends(get_current_user)):
    artists = await db.artists.find({}, {"_id": 0}).sort("name", 1).to_list(2000)
    # fetch event counts per artist
    events = await db.events.find({}, {"_id": 0, "artists": 1, "status": 1}).to_list(5000)
    counts: dict = {}
    for e in events:
        for a in e.get("artists", []):
            counts[a] = counts.get(a, 0) + 1
    for a in artists:
        a["event_count"] = counts.get(a["name"], 0)
    return {"rows": artists, "count": len(artists)}


# ==================================================================
#  Users (admin)
# ==================================================================
@api.get("/users", response_model=List[UserOut])
async def list_users(_admin: dict = Depends(require_admin)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).sort("created_at", 1).to_list(500)
    return users


# ==================================================================
#  Inquiries (public contact submissions visible in dashboard)
# ==================================================================
@api.get("/inquiries")
async def list_inquiries(_user: dict = Depends(get_current_user)):
    docs = await db.contact_submissions.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get("created_at"), datetime):
            d["created_at"] = d["created_at"].isoformat()
    return docs


# ==================================================================
#  Startup & app wiring
# ==================================================================
app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def _on_startup():
    await ensure_indexes(db)
    await seed_users(db)
    await seed_dashboard_data(db)
    logger.info("Lexium Live API ready — users/artists/events/contacts seeded")


@app.on_event("shutdown")
async def _on_shutdown():
    client.close()
