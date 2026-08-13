import time
import requests


def run_single_test(test_case, timeout=15):

    method = test_case["method"]
    endpoint = test_case["endpoint"]
    expected_status = test_case["expected_status"]

    start = time.perf_counter()

    try:

        response = requests.request(
            method=method,
            url=endpoint,
            timeout=timeout
        )

        elapsed = time.perf_counter() - start

        passed = response.status_code == expected_status

        return {
            "test_id": test_case["test_id"],
            "test_name": test_case["name"],
            "method": method,
            "endpoint": endpoint,
            "expected_status": expected_status,
            "actual_status": response.status_code,
            "result": "PASS" if passed else "FAIL",
            "response_time": round(elapsed, 3),
            "error_message": None if passed else (
                f"Expected HTTP {expected_status}, "
                f"received HTTP {response.status_code}"
            )
        }

    except requests.exceptions.Timeout:

        elapsed = time.perf_counter() - start

        return {
            "test_id": test_case["test_id"],
            "test_name": test_case["name"],
            "method": method,
            "endpoint": endpoint,
            "expected_status": expected_status,
            "actual_status": None,
            "result": "FAIL",
            "response_time": round(elapsed, 3),
            "error_message": "Request timed out"
        }

    except requests.exceptions.ConnectionError as exc:

        elapsed = time.perf_counter() - start

        return {
            "test_id": test_case["test_id"],
            "test_name": test_case["name"],
            "method": method,
            "endpoint": endpoint,
            "expected_status": expected_status,
            "actual_status": None,
            "result": "FAIL",
            "response_time": round(elapsed, 3),
            "error_message": f"Connection failed: {str(exc)}"
        }

    except Exception as exc:

        elapsed = time.perf_counter() - start

        return {
            "test_id": test_case["test_id"],
            "test_name": test_case["name"],
            "method": method,
            "endpoint": endpoint,
            "expected_status": expected_status,
            "actual_status": None,
            "result": "FAIL",
            "response_time": round(elapsed, 3),
            "error_message": str(exc)
        }


def run_tests(test_cases, timeout=15):

    results = []

    for test_case in test_cases:

        result = run_single_test(
            test_case,
            timeout
        )

        results.append(result)

    return results