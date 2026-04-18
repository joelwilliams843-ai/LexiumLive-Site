"""Seed demonstration data for the Lexium Live dashboard."""
import uuid
from datetime import datetime, timezone, timedelta


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _future(days: int) -> str:
    return (datetime.now(timezone.utc) + timedelta(days=days)).isoformat()


def _past(days: int) -> str:
    return (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()


ARTIST_SEED = [
    {
        "name": "Lattimore",
        "agency": "Artist Group International",
        "agent_first_name": "Marcus",
        "agent_last_name": "Bell",
        "agency_email": "marcus@agi.com",
        "agent_phone": "+1 (404) 555-0142",
        "quote_min": 35000, "quote_max": 55000,
        "genre": "R&B / Soul",
        "status": "active",
        "notes": "Strong Atlanta draw; prefers Saturday night slots. Requires 60-minute set minimum.",
    },
    {
        "name": "Calvin Richardson",
        "agency": "APA Talent",
        "agent_first_name": "Denise",
        "agent_last_name": "Holloway",
        "agency_email": "dholloway@apa-agency.com",
        "agent_phone": "+1 (310) 555-0187",
        "quote_min": 25000, "quote_max": 40000,
        "genre": "R&B / Soul",
        "status": "active",
        "notes": "Flexible scheduling. Rider includes hospitality package tier 2.",
    },
    {
        "name": "Tucka",
        "agency": "The Coda Agency",
        "agent_first_name": "Jerome",
        "agent_last_name": "Wilkins",
        "agency_email": "jerome@codaagency.com",
        "agent_phone": "+1 (615) 555-0133",
        "quote_min": 20000, "quote_max": 32500,
        "genre": "Southern Soul",
        "status": "active",
        "notes": "Headliner for Southern Soul festival runs. Strong regional following.",
    },
    {
        "name": "Con Funk Shun",
        "agency": "Paradigm Talent Agency",
        "agent_first_name": "Andre",
        "agent_last_name": "Mitchell",
        "agency_email": "amitchell@paradigmagency.com",
        "agent_phone": "+1 (212) 555-0198",
        "quote_min": 45000, "quote_max": 65000,
        "genre": "Funk / R&B",
        "status": "active",
        "notes": "Legacy act. 90-minute set. Requires private green room + artist catering.",
    },
    {
        "name": "ZAPP",
        "agency": "UTA — United Talent Agency",
        "agent_first_name": "Patrice",
        "agent_last_name": "Nguyen",
        "agency_email": "pnguyen@unitedtalent.com",
        "agent_phone": "+1 (212) 555-0177",
        "quote_min": 55000, "quote_max": 85000,
        "genre": "Funk / Electro",
        "status": "active",
        "notes": "Full talkbox rig required. Advance rider 30 days prior.",
    },
    {
        "name": "Jeter Jones",
        "agency": "Independent",
        "agent_first_name": "Jeter",
        "agent_last_name": "Jones",
        "agency_email": "booking@jeterjones.com",
        "agent_phone": "+1 (504) 555-0110",
        "quote_min": 15000, "quote_max": 25000,
        "genre": "Southern Soul / Blues",
        "status": "active",
        "notes": "Self-booked. Strong in Louisiana + Mississippi markets.",
    },
    {
        "name": "Fat Daddy",
        "agency": "Southern Soul Entertainment",
        "agent_first_name": "Curtis",
        "agent_last_name": "Jackson",
        "agency_email": "curtis@sse-booking.com",
        "agent_phone": "+1 (662) 555-0156",
        "quote_min": 12000, "quote_max": 22000,
        "genre": "Southern Soul",
        "status": "active",
        "notes": "Festival favorite. 45-min sets. Day-of-show confirmations OK.",
    },
    {
        "name": "J. Red",
        "agency": "Independent",
        "agent_first_name": "Jonathan",
        "agent_last_name": "Redding",
        "agency_email": "jred.booking@gmail.com",
        "agent_phone": "+1 (901) 555-0139",
        "quote_min": 10000, "quote_max": 18000,
        "genre": "Southern Soul",
        "status": "active",
        "notes": "Rising act. Good opener/mid-card slot.",
    },
    {
        "name": "Tabu",
        "agency": "MVD Entertainment",
        "agent_first_name": "Alana",
        "agent_last_name": "Franco",
        "agency_email": "afranco@mvd.com",
        "agent_phone": "+1 (718) 555-0121",
        "quote_min": 18000, "quote_max": 28000,
        "genre": "R&B",
        "status": "pending",
        "notes": "Quote pending routing confirmation for Q2.",
    },
    {
        "name": "Soul Cartel",
        "agency": "Independent",
        "agent_first_name": "Regina",
        "agent_last_name": "Powers",
        "agency_email": "bookings@soulcartel.live",
        "agent_phone": "+1 (404) 555-0102",
        "quote_min": 8000, "quote_max": 14000,
        "genre": "Neo-Soul",
        "status": "active",
        "notes": "Atlanta-based ensemble. Ideal for upscale ticketed events.",
    },
]


EVENT_SEED = [
    {
        "title": "New Year's Eve Celebration",
        "venue": "Londzell Performing Arts Theatre",
        "location": "Tucker, GA",
        "date": "2025-12-31T19:00:00Z",
        "status": "confirmed",
        "artists": ["ZAPP", "Con Funk Shun", "Soul Cartel"],
        "promoter": "Lexium Live, Inc.",
        "capacity": 2200,
        "ticket_price_min": 85,
        "ticket_price_max": 175,
        "notes": "VIP meet & greet tier active. Advance riders collected.",
    },
    {
        "title": "One Southern Soul Music Festival 2026",
        "venue": "Wolf Creek Amphitheater",
        "location": "Atlanta, GA",
        "date": _future(125),
        "status": "hold",
        "artists": ["Tucka", "Calvin Richardson", "Lattimore", "Jeter Jones"],
        "promoter": "Lexium Live, Inc.",
        "capacity": 7500,
        "ticket_price_min": 55,
        "ticket_price_max": 225,
        "notes": "Routing held pending Lattimore confirmation.",
    },
    {
        "title": "Spring Soul Revue — Birmingham",
        "venue": "BJCC Concert Hall",
        "location": "Birmingham, AL",
        "date": _future(62),
        "status": "confirmed",
        "artists": ["Fat Daddy", "J. Red", "Tabu"],
        "promoter": "Lexium Live, Inc.",
        "capacity": 2900,
        "ticket_price_min": 45,
        "ticket_price_max": 95,
        "notes": "Marketing buy launched. 40% sold.",
    },
    {
        "title": "Corporate — AT&T Executive Retreat",
        "venue": "Private Estate",
        "location": "Palm Beach, FL",
        "date": _future(45),
        "status": "contracted",
        "artists": ["Soul Cartel"],
        "promoter": "AT&T (via Lexium Live)",
        "capacity": 400,
        "ticket_price_min": 0,
        "ticket_price_max": 0,
        "notes": "Private corporate — fully funded. NDA on file.",
    },
    {
        "title": "Atlanta Soul Summer",
        "venue": "Coca-Cola Roxy",
        "location": "Atlanta, GA",
        "date": _future(95),
        "status": "prospect",
        "artists": ["Calvin Richardson", "Soul Cartel"],
        "promoter": "Lexium Live, Inc.",
        "capacity": 3600,
        "ticket_price_min": 65,
        "ticket_price_max": 120,
        "notes": "Prospect — venue hold requested.",
    },
    {
        "title": "Fall Funk Classic",
        "venue": "Cobb Energy Centre",
        "location": "Atlanta, GA",
        "date": _future(180),
        "status": "prospect",
        "artists": ["Con Funk Shun", "ZAPP"],
        "promoter": "Lexium Live, Inc.",
        "capacity": 2750,
        "ticket_price_min": 75,
        "ticket_price_max": 185,
        "notes": "Double bill. Budget under review.",
    },
]


CONTACT_SEED = [
    {"type": "agency", "name": "Artist Group International", "contact_person": "Marcus Bell", "email": "marcus@agi.com", "phone": "+1 (404) 555-0142", "location": "Atlanta, GA", "linked_artists": ["Lattimore"], "notes": "Primary buyer relationship."},
    {"type": "agency", "name": "APA Talent", "contact_person": "Denise Holloway", "email": "dholloway@apa-agency.com", "phone": "+1 (310) 555-0187", "location": "Los Angeles, CA", "linked_artists": ["Calvin Richardson"], "notes": ""},
    {"type": "agency", "name": "Paradigm Talent Agency", "contact_person": "Andre Mitchell", "email": "amitchell@paradigmagency.com", "phone": "+1 (212) 555-0198", "location": "New York, NY", "linked_artists": ["Con Funk Shun"], "notes": ""},
    {"type": "venue", "name": "Wolf Creek Amphitheater", "contact_person": "Teresa Kim", "email": "bookings@wolfcreekamp.com", "phone": "+1 (404) 555-0210", "location": "Atlanta, GA", "linked_artists": [], "notes": "Capacity 7,500. Outdoor — seasonal."},
    {"type": "venue", "name": "Londzell Performing Arts Theatre", "contact_person": "David Harrington", "email": "events@londzellpat.com", "phone": "+1 (770) 555-0149", "location": "Tucker, GA", "linked_artists": [], "notes": "Capacity 2,200."},
    {"type": "venue", "name": "Coca-Cola Roxy", "contact_person": "Sabrina Reyes", "email": "srayes@roxy.com", "phone": "+1 (470) 555-0166", "location": "Atlanta, GA", "linked_artists": [], "notes": "Capacity 3,600."},
    {"type": "promoter", "name": "MeccaBooking Southern", "contact_person": "Leon Mathis", "email": "lmathis@meccabooking.com", "phone": "+1 (615) 555-0128", "location": "Nashville, TN", "linked_artists": [], "notes": "Co-promoter on southern routing."},
    {"type": "manager", "name": "Starline Artist Management", "contact_person": "Kesha Burns", "email": "kburns@starlineam.com", "phone": "+1 (323) 555-0113", "location": "Los Angeles, CA", "linked_artists": ["Lattimore"], "notes": "Artist management — approval chain."},
]


async def seed_dashboard_data(db) -> None:
    """Idempotent: only seeds if collection is empty."""
    if await db.artists.count_documents({}) == 0:
        for a in ARTIST_SEED:
            doc = {
                "id": str(uuid.uuid4()),
                "created_at": _now_iso(),
                "updated_at": _now_iso(),
                **a,
            }
            await db.artists.insert_one(doc)

    if await db.events.count_documents({}) == 0:
        for e in EVENT_SEED:
            doc = {
                "id": str(uuid.uuid4()),
                "created_at": _now_iso(),
                "updated_at": _now_iso(),
                **e,
            }
            await db.events.insert_one(doc)

    if await db.contacts.count_documents({}) == 0:
        for c in CONTACT_SEED:
            doc = {
                "id": str(uuid.uuid4()),
                "created_at": _now_iso(),
                "updated_at": _now_iso(),
                **c,
            }
            await db.contacts.insert_one(doc)
