def analyze_failure(test, result):
    return f"""
Test '{test['name']}' failed.

Expected status: {test['expected_status']}
Actual status: {result.get('actual')}

Possible issue:
- Endpoint may be incorrect
- Backend logic might be broken
- Input validation missing
"""