import json

def generate_test_cases(feature: str):
    return [
        {
            "name": "Valid login",
            "method": "POST",
            "endpoint": "/login",
            "input": {"email": "user@test.com", "password": "123456"},
            "expected_status": 200
        },
        {
            "name": "Invalid password",
            "method": "POST",
            "endpoint": "/login",
            "input": {"email": "user@test.com", "password": "wrong"},
            "expected_status": 401
        },
        {
            "name": "Empty fields",
            "method": "POST",
            "endpoint": "/login",
            "input": {"email": "", "password": ""},
            "expected_status": 400
        }
    ]