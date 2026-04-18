"""
Lexium Live API Tests
Tests for: GET /api/, POST /api/contact, GET /api/contact, POST /api/status
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestHealthEndpoint:
    """Test GET /api/ health endpoint"""
    
    def test_api_root_returns_200(self):
        """GET /api/ should return 200 with Lexium Live API message"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "Lexium Live API" in data["message"]
        assert data.get("status") == "ok"


class TestContactEndpoint:
    """Test POST /api/contact and GET /api/contact endpoints"""
    
    def test_create_contact_valid_payload(self):
        """POST /api/contact with valid payload returns 201 with UUID id and created_at"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        payload = {
            "name": "Test User",
            "email": unique_email,
            "message": "This is a test message for the contact form."
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 201, f"Expected 201, got {response.status_code}: {response.text}"
        
        data = response.json()
        # Verify required fields in response
        assert "id" in data, "Response should contain 'id'"
        assert "created_at" in data, "Response should contain 'created_at'"
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["message"] == payload["message"]
        
        # Verify UUID format for id
        try:
            uuid.UUID(data["id"])
        except ValueError:
            pytest.fail(f"id '{data['id']}' is not a valid UUID")
    
    def test_create_contact_with_optional_fields(self):
        """POST /api/contact with all optional fields returns 201"""
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        payload = {
            "name": "Full Test User",
            "email": unique_email,
            "company": "Test Company Inc.",
            "phone": "(555) 123-4567",
            "project_type": "Concert",
            "budget": "$50k - $100k",
            "event_date": "March 2026",
            "message": "Full test message with all optional fields."
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 201
        
        data = response.json()
        assert data["company"] == payload["company"]
        assert data["phone"] == payload["phone"]
        assert data["project_type"] == payload["project_type"]
        assert data["budget"] == payload["budget"]
        assert data["event_date"] == payload["event_date"]
    
    def test_create_contact_missing_name(self):
        """POST /api/contact without name should return 422"""
        payload = {
            "email": "test@example.com",
            "message": "Test message"
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for missing name, got {response.status_code}"
    
    def test_create_contact_missing_email(self):
        """POST /api/contact without email should return 422"""
        payload = {
            "name": "Test User",
            "message": "Test message"
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for missing email, got {response.status_code}"
    
    def test_create_contact_missing_message(self):
        """POST /api/contact without message should return 422"""
        payload = {
            "name": "Test User",
            "email": "test@example.com"
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for missing message, got {response.status_code}"
    
    def test_create_contact_invalid_email(self):
        """POST /api/contact with invalid email should return 422"""
        payload = {
            "name": "Test User",
            "email": "not-a-valid-email",
            "message": "Test message"
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for invalid email, got {response.status_code}"
    
    def test_create_contact_empty_name(self):
        """POST /api/contact with empty name should return 422"""
        payload = {
            "name": "",
            "email": "test@example.com",
            "message": "Test message"
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for empty name, got {response.status_code}"
    
    def test_create_contact_empty_message(self):
        """POST /api/contact with empty message should return 422"""
        payload = {
            "name": "Test User",
            "email": "test@example.com",
            "message": ""
        }
        response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert response.status_code == 422, f"Expected 422 for empty message, got {response.status_code}"
    
    def test_get_contact_submissions(self):
        """GET /api/contact returns list sorted desc by created_at, no _id field"""
        # First create a submission to ensure there's data
        unique_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        payload = {
            "name": "List Test User",
            "email": unique_email,
            "message": "Test message for list endpoint."
        }
        create_response = requests.post(f"{BASE_URL}/api/contact", json=payload)
        assert create_response.status_code == 201
        created_id = create_response.json()["id"]
        
        # Now get the list
        response = requests.get(f"{BASE_URL}/api/contact")
        assert response.status_code == 200
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        assert len(data) > 0, "Should have at least one submission"
        
        # Verify no _id field in any submission
        for submission in data:
            assert "_id" not in submission, "Response should not contain MongoDB _id field"
            assert "id" in submission, "Each submission should have 'id' field"
            assert "created_at" in submission, "Each submission should have 'created_at' field"
        
        # Verify the created submission is in the list
        found = any(s["id"] == created_id for s in data)
        assert found, f"Created submission {created_id} should be in the list"
        
        # Verify sorting (desc by created_at) - check first few items
        if len(data) >= 2:
            for i in range(len(data) - 1):
                # created_at should be in descending order
                assert data[i]["created_at"] >= data[i+1]["created_at"], \
                    f"Submissions should be sorted desc by created_at"


class TestStatusEndpoint:
    """Test POST /api/status endpoint (regression)"""
    
    def test_create_status_check(self):
        """POST /api/status should work (regression test)"""
        payload = {
            "client_name": "Test Client"
        }
        response = requests.post(f"{BASE_URL}/api/status", json=payload)
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert "id" in data
        assert "client_name" in data
        assert data["client_name"] == payload["client_name"]
        assert "timestamp" in data


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
