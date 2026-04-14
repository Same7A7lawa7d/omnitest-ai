from ai_test_generator import generate_test_cases
from test_runner import run_test_cases
from bug_analyzer import analyze_failure


def main():
    feature = "Login API"

    print("\n=== STEP 1: GENERATE TEST CASES ===")
    test_cases = generate_test_cases(feature)

    for t in test_cases:
        print(f"- {t['name']}")

    print("\n=== STEP 2: RUN TESTS ===")
    base_url = "http://127.0.0.1:8000"  # safe testing API
    results = run_test_cases(test_cases, base_url)

    for r in results:
        print(f"{r['name']} → {r['status']}")

    print("\n=== STEP 3: ANALYZE FAILURES ===")
    for test, result in zip(test_cases, results):
        if result["status"] != "PASS":
            analysis = analyze_failure(test, result)
            print(f"\n[BUG] {test['name']}")
            print(analysis)


if __name__ == "__main__":
    main()