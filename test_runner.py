import requests

def run_test_cases(test_cases, base_url):
    results = []

    for test in test_cases:
        url = base_url + test["endpoint"]

        try:
            response = requests.request(
                method=test["method"],
                url=url,
                json=test["input"]
            )

            passed = response.status_code == test["expected_status"]

            results.append({
                "name": test["name"],
                "status": "PASS" if passed else "FAIL",
                "expected": test["expected_status"],
                "actual": response.status_code
            })

        except Exception as e:
            results.append({
                "name": test["name"],
                "status": "ERROR",
                "error": str(e)
            })

    return results