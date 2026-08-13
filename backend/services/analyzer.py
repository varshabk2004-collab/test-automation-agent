def analyze_failure(result):

    if result["result"] == "PASS":
        return {
            "severity": "NONE",
            "analysis": "Test passed successfully."
        }

    error = result.get("error_message") or ""

    if "timed out" in error.lower():

        return {
            "severity": "HIGH",
            "analysis": (
                "The application did not respond within the configured "
                "timeout. Check server availability, network latency, "
                "database operations and long-running requests."
            )
        }

    if "connection failed" in error.lower():

        return {
            "severity": "CRITICAL",
            "analysis": (
                "The target application could not be reached. "
                "Verify that the application server is running and "
                "the configured URL is correct."
            )
        }

    actual = result.get("actual_status")
    expected = result.get("expected_status")

    if actual is not None:

        if actual >= 500:

            return {
                "severity": "CRITICAL",
                "analysis": (
                    f"The server returned HTTP {actual}. "
                    "This normally indicates a server-side failure. "
                    "Check application logs, exceptions, database "
                    "connectivity and backend services."
                )
            }

        if actual == 401 or actual == 403:

            return {
                "severity": "HIGH",
                "analysis": (
                    "The endpoint rejected the request because of "
                    "authentication or authorization. Verify credentials, "
                    "tokens, roles and access permissions."
                )
            }

        if actual >= 400:

            return {
                "severity": "MEDIUM",
                "analysis": (
                    f"The endpoint returned HTTP {actual} while "
                    f"HTTP {expected} was expected. Check routing, "
                    "request validation and endpoint configuration."
                )
            }

    return {
        "severity": "MEDIUM",
        "analysis": (
            "The test result does not match the expected result. "
            "Review the endpoint behavior and test expectations."
        )
    }