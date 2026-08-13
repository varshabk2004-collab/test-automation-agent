def generate_test_cases(target_url):
    base_url = target_url.rstrip("/")

    return [
        {
            "test_id": "API-001",
            "name": "Target application is reachable",
            "method": "GET",
            "endpoint": base_url,
            "expected_status": 200
        },
        {
            "test_id": "API-002",
            "name": "Target rejects unsupported endpoint",
            "method": "GET",
            "endpoint": base_url + "/test-agent-invalid-endpoint-404",
            "expected_status": 404
        },
        {
            "test_id": "API-003",
            "name": "Target handles missing endpoint correctly",
            "method": "GET",
            "endpoint": base_url + "/this-endpoint-does-not-exist",
            "expected_status": 404
        }
    ]