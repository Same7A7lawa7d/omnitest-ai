"""
AI Service — Mock mode (no API key required).
Returns realistic hardcoded test cases and bug analysis for testing the full flow.
"""
import json
from typing import Optional


# ─── Mock Data ───────────────────────────────────────────────────────────────

_MOCK_TEST_CASES = [
    {
        "name": "Login with valid credentials",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "user@example.com", "password": "Password123"},
        "headers": None,
        "expected_status": 200,
        "expected_response": {"success": True},
        "test_type": "positive",
        "description": "Valid email and password should return 200 with a token",
    },
    {
        "name": "Login with wrong password",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "user@example.com", "password": "wrongpass"},
        "headers": None,
        "expected_status": 401,
        "expected_response": None,
        "test_type": "negative",
        "description": "Wrong password should return 401 Unauthorized",
    },
    {
        "name": "Login with missing email",
        "method": "POST",
        "endpoint": "/login",
        "input": {"password": "Password123"},
        "headers": None,
        "expected_status": 422,
        "expected_response": None,
        "test_type": "negative",
        "description": "Missing email field should return 422 validation error",
    },
    {
        "name": "Login with missing password",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "user@example.com"},
        "headers": None,
        "expected_status": 422,
        "expected_response": None,
        "test_type": "negative",
        "description": "Missing password field should return 422 validation error",
    },
    {
        "name": "Login with empty body",
        "method": "POST",
        "endpoint": "/login",
        "input": {},
        "headers": None,
        "expected_status": 422,
        "expected_response": None,
        "test_type": "negative",
        "description": "Empty request body should return 422 validation error",
    },
    {
        "name": "Login with invalid email format",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "not-an-email", "password": "Password123"},
        "headers": None,
        "expected_status": 422,
        "expected_response": None,
        "test_type": "negative",
        "description": "Invalid email format should be rejected",
    },
    {
        "name": "Login with non-existent user",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "ghost@nowhere.com", "password": "Password123"},
        "headers": None,
        "expected_status": 401,
        "expected_response": None,
        "test_type": "negative",
        "description": "Non-existent user should return 401",
    },
    {
        "name": "Get user profile with valid token",
        "method": "GET",
        "endpoint": "/profile",
        "input": None,
        "headers": {"Authorization": "Bearer mock-token-123"},
        "expected_status": 200,
        "expected_response": None,
        "test_type": "positive",
        "description": "Valid token should allow access to profile",
    },
    {
        "name": "Get user profile without token",
        "method": "GET",
        "endpoint": "/profile",
        "input": None,
        "headers": None,
        "expected_status": 401,
        "expected_response": None,
        "test_type": "negative",
        "description": "Missing token should return 401",
    },
    {
        "name": "Login with SQL injection attempt",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "' OR 1=1 --", "password": "anything"},
        "headers": None,
        "expected_status": 422,
        "expected_response": None,
        "test_type": "edge",
        "description": "SQL injection in email field should be rejected safely",
    },
    {
        "name": "Login with very long password",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "user@example.com", "password": "A" * 500},
        "headers": None,
        "expected_status": 400,
        "expected_response": None,
        "test_type": "edge",
        "description": "Extremely long password should be handled gracefully",
    },
    {
        "name": "Login with special characters in email",
        "method": "POST",
        "endpoint": "/login",
        "input": {"email": "user+test@example.co.uk", "password": "Password123"},
        "headers": None,
        "expected_status": 200,
        "expected_response": None,
        "test_type": "edge",
        "description": "Valid email with special characters should be accepted",
    },
    {
        "name": "Logout with valid token",
        "method": "POST",
        "endpoint": "/logout",
        "input": None,
        "headers": {"Authorization": "Bearer mock-token-123"},
        "expected_status": 200,
        "expected_response": None,
        "test_type": "positive",
        "description": "Valid token logout should return 200",
    },
]

_MOCK_BUG_ANALYSIS = {
    "root_cause": "The API endpoint returned an unexpected HTTP status code. The server-side validation logic is likely missing or incorrectly configured for this input.",
    "severity": "high",
    "explanation": "The test sent a request with the expected input but received a different status code than anticipated. This indicates a mismatch between the API contract and the actual implementation. Common causes include missing input validation, incorrect route configuration, or unhandled edge cases in the business logic.",
    "recommended_fix": "1. Review the endpoint handler and verify input validation rules. 2. Ensure the correct HTTP status codes are returned for each scenario. 3. Add unit tests to cover this specific input case. 4. Check if middleware (auth, validation) is correctly applied to this route.",
    "code_suggestion": "# Example fix: ensure proper validation and status code\n@app.post('/login')\ndef login(data: LoginRequest):\n    user = db.find_user(data.email)\n    if not user or not verify_password(data.password, user.password_hash):\n        raise HTTPException(status_code=401, detail='Invalid credentials')\n    token = create_token(user.id)\n    return {'success': True, 'token': token}",
    "affected_components": ["API Route Handler", "Input Validation Layer", "Authentication Middleware"],
}


# ─── Public API ──────────────────────────────────────────────────────────────

async def generate_test_cases(feature_description: str) -> list[dict]:
    """Return mock test cases (no AI call)."""
    return _MOCK_TEST_CASES


async def analyze_failure(
    *,
    test_name: str,
    description: str,
    method: str,
    endpoint: str,
    input_data: Optional[dict],
    expected_status: int,
    actual_status: Optional[int],
    response_body: Optional[str],
    error: Optional[str],
) -> dict:
    """Return mock bug analysis (no AI call)."""
    return _MOCK_BUG_ANALYSIS
