"""
Lexium Live API Tests - Comprehensive backend testing
Tests: Auth, Artists CRUD, Events CRUD, Contacts CRUD, Documents, Stats, Reports, Users
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials from env
ADMIN_EMAIL = "admin@lexiumlive.com"
ADMIN_PASSWORD = "LexiumAdmin!2026"
STAFF_EMAIL = "staff@lexiumlive.com"
STAFF_PASSWORD = "LexiumStaff!2026"


@pytest.fixture(scope="module")
def api_client():
    """Shared requests session"""
    session = requests.Session()
    session.headers.update({"Content-Type": "application/json"})
    return session


@pytest.fixture(scope="module")
def admin_token(api_client):
    """Get admin authentication token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": ADMIN_EMAIL,
        "password": ADMIN_PASSWORD
    })
    assert response.status_code == 200, f"Admin login failed: {response.text}"
    data = response.json()
    assert "access_token" in data
    return data["access_token"]


@pytest.fixture(scope="module")
def staff_token(api_client):
    """Get staff authentication token"""
    response = api_client.post(f"{BASE_URL}/api/auth/login", json={
        "email": STAFF_EMAIL,
        "password": STAFF_PASSWORD
    })
    assert response.status_code == 200, f"Staff login failed: {response.text}"
    data = response.json()
    assert "access_token" in data
    return data["access_token"]


@pytest.fixture(scope="module")
def admin_client(api_client, admin_token):
    """Session with admin auth header"""
    api_client.headers.update({"Authorization": f"Bearer {admin_token}"})
    return api_client


# ============================================================
# Health Check
# ============================================================
class TestHealthCheck:
    """Basic API health check"""
    
    def test_api_root(self, api_client):
        """GET /api/ returns 200 with status ok"""
        response = api_client.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "ok"
        assert "Lexium Live" in data.get("message", "")
        print("✓ API root health check passed")


# ============================================================
# Authentication Tests
# ============================================================
class TestAuth:
    """Authentication endpoint tests"""
    
    def test_login_admin_success(self, api_client):
        """POST /api/auth/login with admin credentials returns 200 with tokens"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        
        # Verify response structure
        assert "user" in data
        assert "access_token" in data
        assert "refresh_token" in data
        
        # Verify user data
        user = data["user"]
        assert user["email"] == ADMIN_EMAIL
        assert user["role"] == "admin"
        assert "id" in user
        assert "name" in user
        print("✓ Admin login success")
    
    def test_login_staff_success(self, api_client):
        """POST /api/auth/login with staff credentials returns 200"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": STAFF_EMAIL,
            "password": STAFF_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        
        assert "user" in data
        assert data["user"]["email"] == STAFF_EMAIL
        assert data["user"]["role"] == "staff"
        print("✓ Staff login success")
    
    def test_login_invalid_password(self, api_client):
        """POST /api/auth/login with wrong password returns 401"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": ADMIN_EMAIL,
            "password": "wrongpassword"
        })
        assert response.status_code == 401
        print("✓ Invalid password returns 401")
    
    def test_login_invalid_email(self, api_client):
        """POST /api/auth/login with non-existent email returns 401"""
        response = api_client.post(f"{BASE_URL}/api/auth/login", json={
            "email": "nonexistent@example.com",
            "password": "anypassword"
        })
        assert response.status_code == 401
        print("✓ Invalid email returns 401")
    
    def test_me_with_token(self, api_client, admin_token):
        """GET /api/auth/me with Bearer token returns current user"""
        response = api_client.get(
            f"{BASE_URL}/api/auth/me",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == ADMIN_EMAIL
        assert data["role"] == "admin"
        print("✓ /auth/me with token returns user")
    
    def test_me_without_token(self):
        """GET /api/auth/me without token returns 401"""
        # Use fresh session without any auth headers
        response = requests.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 401
        print("✓ /auth/me without token returns 401")
    
    def test_logout(self, api_client, admin_token):
        """POST /api/auth/logout works"""
        response = api_client.post(
            f"{BASE_URL}/api/auth/logout",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data.get("ok") == True
        print("✓ Logout works")


# ============================================================
# Artists CRUD Tests
# ============================================================
class TestArtists:
    """Artists CRUD endpoint tests"""
    
    def test_list_artists_requires_auth(self, api_client):
        """GET /api/artists without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/artists")
        assert response.status_code == 401
        print("✓ Artists list requires auth")
    
    def test_list_artists_with_auth(self, api_client, admin_token):
        """GET /api/artists returns seeded artists (>=10)"""
        response = api_client.get(
            f"{BASE_URL}/api/artists",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 10, f"Expected >=10 artists, got {len(data)}"
        
        # Verify artist structure
        artist = data[0]
        assert "id" in artist
        assert "name" in artist
        assert "status" in artist
        print(f"✓ Artists list returns {len(data)} artists")
    
    def test_search_artists(self, api_client, admin_token):
        """GET /api/artists?search=Lattimore returns matching artist"""
        response = api_client.get(
            f"{BASE_URL}/api/artists?search=Lattimore",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert any("Lattimore" in a["name"] for a in data)
        print("✓ Artists search works")
    
    def test_filter_artists_by_status(self, api_client, admin_token):
        """GET /api/artists?status=active filters by status"""
        response = api_client.get(
            f"{BASE_URL}/api/artists?status=active",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert all(a["status"] == "active" for a in data)
        print(f"✓ Artists filter by status works ({len(data)} active)")
    
    def test_create_artist(self, api_client, admin_token):
        """POST /api/artists creates new artist"""
        unique_name = f"TEST_Artist_{uuid.uuid4().hex[:8]}"
        payload = {
            "name": unique_name,
            "agency": "Test Agency",
            "genre": "Test Genre",
            "status": "active",
            "quote_min": 10000,
            "quote_max": 20000
        }
        response = api_client.post(
            f"{BASE_URL}/api/artists",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == unique_name
        assert "id" in data
        
        # Verify persistence with GET
        get_response = api_client.get(
            f"{BASE_URL}/api/artists/{data['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_response.status_code == 200
        assert get_response.json()["name"] == unique_name
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/artists/{data['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Artist create and verify works")
    
    def test_update_artist(self, api_client, admin_token):
        """PUT /api/artists/{id} updates artist"""
        # Create test artist
        unique_name = f"TEST_Update_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/artists",
            json={"name": unique_name, "genre": "Original"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        artist_id = create_resp.json()["id"]
        
        # Update
        update_resp = api_client.put(
            f"{BASE_URL}/api/artists/{artist_id}",
            json={"name": unique_name, "genre": "Updated Genre"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert update_resp.status_code == 200
        assert update_resp.json()["genre"] == "Updated Genre"
        
        # Verify persistence
        get_resp = api_client.get(
            f"{BASE_URL}/api/artists/{artist_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_resp.json()["genre"] == "Updated Genre"
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/artists/{artist_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Artist update works")
    
    def test_delete_artist(self, api_client, admin_token):
        """DELETE /api/artists/{id} removes artist"""
        # Create test artist
        unique_name = f"TEST_Delete_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/artists",
            json={"name": unique_name},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        artist_id = create_resp.json()["id"]
        
        # Delete
        delete_resp = api_client.delete(
            f"{BASE_URL}/api/artists/{artist_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert delete_resp.status_code == 200
        
        # Verify removal
        get_resp = api_client.get(
            f"{BASE_URL}/api/artists/{artist_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_resp.status_code == 404
        print("✓ Artist delete works")


# ============================================================
# Events CRUD Tests
# ============================================================
class TestEvents:
    """Events CRUD endpoint tests"""
    
    def test_list_events_requires_auth(self, api_client):
        """GET /api/events without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/events")
        assert response.status_code == 401
        print("✓ Events list requires auth")
    
    def test_list_events_with_auth(self, api_client, admin_token):
        """GET /api/events returns seeded events (>=6)"""
        response = api_client.get(
            f"{BASE_URL}/api/events",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 6, f"Expected >=6 events, got {len(data)}"
        print(f"✓ Events list returns {len(data)} events")
    
    def test_create_event(self, api_client, admin_token):
        """POST /api/events creates new event"""
        unique_title = f"TEST_Event_{uuid.uuid4().hex[:8]}"
        payload = {
            "title": unique_title,
            "venue": "Test Venue",
            "location": "Test City",
            "status": "prospect"
        }
        response = api_client.post(
            f"{BASE_URL}/api/events",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        data = response.json()
        assert data["title"] == unique_title
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/events/{data['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Event create works")
    
    def test_update_event(self, api_client, admin_token):
        """PUT /api/events/{id} updates event"""
        # Create
        unique_title = f"TEST_EventUpdate_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/events",
            json={"title": unique_title, "venue": "Original Venue"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        event_id = create_resp.json()["id"]
        
        # Update
        update_resp = api_client.put(
            f"{BASE_URL}/api/events/{event_id}",
            json={"title": unique_title, "venue": "Updated Venue"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert update_resp.status_code == 200
        assert update_resp.json()["venue"] == "Updated Venue"
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/events/{event_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Event update works")
    
    def test_delete_event(self, api_client, admin_token):
        """DELETE /api/events/{id} removes event"""
        # Create
        unique_title = f"TEST_EventDelete_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/events",
            json={"title": unique_title},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        event_id = create_resp.json()["id"]
        
        # Delete
        delete_resp = api_client.delete(
            f"{BASE_URL}/api/events/{event_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert delete_resp.status_code == 200
        
        # Verify removal
        get_resp = api_client.get(
            f"{BASE_URL}/api/events/{event_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_resp.status_code == 404
        print("✓ Event delete works")


# ============================================================
# Contacts (Directory) CRUD Tests
# ============================================================
class TestContacts:
    """Contacts (Directory) CRUD endpoint tests"""
    
    def test_list_contacts_requires_auth(self, api_client):
        """GET /api/contacts without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/contacts")
        assert response.status_code == 401
        print("✓ Contacts list requires auth")
    
    def test_list_contacts_with_auth(self, api_client, admin_token):
        """GET /api/contacts returns seeded contacts (>=8)"""
        response = api_client.get(
            f"{BASE_URL}/api/contacts",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 8, f"Expected >=8 contacts, got {len(data)}"
        print(f"✓ Contacts list returns {len(data)} contacts")
    
    def test_create_contact(self, api_client, admin_token):
        """POST /api/contacts creates new contact"""
        unique_name = f"TEST_Contact_{uuid.uuid4().hex[:8]}"
        payload = {
            "name": unique_name,
            "type": "agency",
            "contact_person": "Test Person",
            "email": "test@example.com"
        }
        response = api_client.post(
            f"{BASE_URL}/api/contacts",
            json=payload,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        data = response.json()
        assert data["name"] == unique_name
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/contacts/{data['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Contact create works")
    
    def test_update_contact(self, api_client, admin_token):
        """PUT /api/contacts/{id} updates contact"""
        # Create
        unique_name = f"TEST_ContactUpdate_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/contacts",
            json={"name": unique_name, "type": "venue"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        contact_id = create_resp.json()["id"]
        
        # Update
        update_resp = api_client.put(
            f"{BASE_URL}/api/contacts/{contact_id}",
            json={"name": unique_name, "type": "promoter"},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert update_resp.status_code == 200
        assert update_resp.json()["type"] == "promoter"
        
        # Cleanup
        api_client.delete(
            f"{BASE_URL}/api/contacts/{contact_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Contact update works")
    
    def test_delete_contact(self, api_client, admin_token):
        """DELETE /api/contacts/{id} removes contact"""
        # Create
        unique_name = f"TEST_ContactDelete_{uuid.uuid4().hex[:8]}"
        create_resp = api_client.post(
            f"{BASE_URL}/api/contacts",
            json={"name": unique_name},
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        contact_id = create_resp.json()["id"]
        
        # Delete
        delete_resp = api_client.delete(
            f"{BASE_URL}/api/contacts/{contact_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert delete_resp.status_code == 200
        
        # Verify removal
        get_resp = api_client.get(
            f"{BASE_URL}/api/contacts/{contact_id}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert get_resp.status_code == 404
        print("✓ Contact delete works")


# ============================================================
# Documents Tests
# ============================================================
class TestDocuments:
    """Documents upload/download endpoint tests"""
    
    def test_list_documents_requires_auth(self, api_client):
        """GET /api/documents without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/documents")
        assert response.status_code == 401
        print("✓ Documents list requires auth")
    
    def test_upload_document(self, api_client, admin_token):
        """POST /api/documents with file upload succeeds"""
        files = {
            'file': ('test.txt', b'Test file content', 'text/plain')
        }
        data = {
            'kind': 'document',
            'label': 'Test Document'
        }
        response = requests.post(
            f"{BASE_URL}/api/documents",
            files=files,
            data=data,
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 201
        doc = response.json()
        assert doc["filename"] == "test.txt"
        assert "id" in doc
        
        # Test download
        download_resp = requests.get(
            f"{BASE_URL}/api/documents/{doc['id']}/download",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert download_resp.status_code == 200
        assert download_resp.content == b'Test file content'
        
        # Cleanup
        requests.delete(
            f"{BASE_URL}/api/documents/{doc['id']}",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        print("✓ Document upload and download works")


# ============================================================
# Stats/Overview Tests
# ============================================================
class TestStats:
    """Stats overview endpoint tests"""
    
    def test_stats_overview_requires_auth(self, api_client):
        """GET /api/stats/overview without auth returns 401"""
        response = api_client.get(f"{BASE_URL}/api/stats/overview")
        assert response.status_code == 401
        print("✓ Stats overview requires auth")
    
    def test_stats_overview(self, api_client, admin_token):
        """GET /api/stats/overview returns counts and data"""
        response = api_client.get(
            f"{BASE_URL}/api/stats/overview",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Verify structure
        assert "counts" in data
        assert "revenue_potential" in data
        assert "upcoming" in data
        assert "recent_inquiries" in data
        
        counts = data["counts"]
        assert "total_artists" in counts
        assert "total_events" in counts
        assert "total_contacts" in counts
        print(f"✓ Stats overview: {counts['total_artists']} artists, {counts['total_events']} events")


# ============================================================
# Reports Tests
# ============================================================
class TestReports:
    """Reports endpoint tests"""
    
    def test_events_report(self, api_client, admin_token):
        """GET /api/reports/events returns rows"""
        response = api_client.get(
            f"{BASE_URL}/api/reports/events",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "rows" in data
        assert "count" in data
        assert len(data["rows"]) >= 6
        print(f"✓ Events report: {data['count']} rows")
    
    def test_artists_report(self, api_client, admin_token):
        """GET /api/reports/artists returns rows with event counts"""
        response = api_client.get(
            f"{BASE_URL}/api/reports/artists",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "rows" in data
        assert "count" in data
        assert len(data["rows"]) >= 10
        # Verify event_count is added
        assert "event_count" in data["rows"][0]
        print(f"✓ Artists report: {data['count']} rows")


# ============================================================
# Users (Admin-only) Tests
# ============================================================
class TestUsers:
    """Users endpoint tests (admin-only)"""
    
    def test_list_users_admin(self, api_client, admin_token):
        """GET /api/users returns list when admin"""
        response = api_client.get(
            f"{BASE_URL}/api/users",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        assert len(data) >= 2  # admin + staff
        print(f"✓ Admin can list users: {len(data)} users")
    
    def test_list_users_staff_forbidden(self, api_client, staff_token):
        """GET /api/users returns 403 when staff"""
        response = api_client.get(
            f"{BASE_URL}/api/users",
            headers={"Authorization": f"Bearer {staff_token}"}
        )
        assert response.status_code == 403
        print("✓ Staff cannot list users (403)")


# ============================================================
# Public Contact Form Tests
# ============================================================
class TestPublicContact:
    """Public contact form endpoint tests"""
    
    def test_public_contact_form(self, api_client):
        """POST /api/contact creates submission (public)"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        payload = {
            "name": "Test User",
            "email": unique_email,
            "message": "Test message from API test"
        }
        response = api_client.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 201
        data = response.json()
        assert data["email"] == unique_email
        assert "id" in data
        print("✓ Public contact form works")
    
    def test_inquiries_list(self, api_client, admin_token):
        """GET /api/inquiries returns contact submissions (authenticated)"""
        response = api_client.get(
            f"{BASE_URL}/api/inquiries",
            headers={"Authorization": f"Bearer {admin_token}"}
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Inquiries list: {len(data)} submissions")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
