from flask import Flask, request, jsonify
from flask_cors import CORS

from config import Config
from database import db
from models import TestRun, TestResult

from services.test_generator import generate_test_cases
from services.test_runner import run_tests
from services.analyzer import analyze_failure


def create_app():

    app = Flask(__name__)

    app.config.from_object(Config)

    CORS(app)

    db.init_app(app)

    with app.app_context():
        db.create_all()

    @app.get("/")
    def home():

        return jsonify({
            "name": "Company Test Automation Agent",
            "status": "running",
            "version": "1.0.0"
        })

    @app.get("/api/health")
    def health():

        return jsonify({
            "status": "healthy",
            "service": "test-automation-agent"
        })

    @app.post("/api/test-cases/generate")
    def generate_cases():

        data = request.get_json(silent=True) or {}

        target_url = data.get("target_url", "").strip()

        if not target_url:
            return jsonify({
                "status": "error",
                "message": "target_url is required"
            }), 400

        if not (
            target_url.startswith("http://")
            or target_url.startswith("https://")
        ):
            return jsonify({
                "status": "error",
                "message": "Only HTTP/HTTPS URLs are supported"
            }), 400

        test_cases = generate_test_cases(target_url)

        return jsonify({
            "status": "success",
            "target_url": target_url,
            "total_tests": len(test_cases),
            "test_cases": test_cases
        })

    @app.post("/api/test-runs")
    def execute_tests():

        data = request.get_json(silent=True) or {}

        target_url = data.get("target_url", "").strip()

        if not target_url:
            return jsonify({
                "status": "error",
                "message": "target_url is required"
            }), 400

        if not (
            target_url.startswith("http://")
            or target_url.startswith("https://")
        ):
            return jsonify({
                "status": "error",
                "message": "Only HTTP/HTTPS URLs are supported"
            }), 400

        test_cases = generate_test_cases(target_url)

        results = run_tests(
            test_cases,
            timeout=Config.REQUEST_TIMEOUT
        )

        for result in results:

            analysis = analyze_failure(result)

            result["severity"] = analysis["severity"]
            result["ai_analysis"] = analysis["analysis"]

        total = len(results)

        passed = sum(
            1 for result in results
            if result["result"] == "PASS"
        )

        failed = total - passed

        test_run = TestRun(
            target_url=target_url,
            total_tests=total,
            passed_tests=passed,
            failed_tests=failed,
            status="COMPLETED"
        )

        db.session.add(test_run)

        db.session.flush()

        for result in results:

            db_result = TestResult(
                run_id=test_run.id,
                test_id=result["test_id"],
                test_name=result["test_name"],
                method=result["method"],
                endpoint=result["endpoint"],
                expected_status=result["expected_status"],
                actual_status=result["actual_status"],
                result=result["result"],
                response_time=result["response_time"],
                error_message=result["error_message"],
                severity=result["severity"],
                ai_analysis=result["ai_analysis"]
            )

            db.session.add(db_result)

        db.session.commit()

        return jsonify({
            "status": "success",
            "run_id": test_run.id,
            "target_url": target_url,
            "summary": {
                "total": total,
                "passed": passed,
                "failed": failed,
                "pass_rate": round(
                    (passed / total) * 100,
                    2
                ) if total else 0
            },
            "results": results
        })

    @app.get("/api/test-runs")
    def get_test_runs():

        runs = TestRun.query.order_by(
            TestRun.created_at.desc()
        ).all()

        return jsonify({
            "status": "success",
            "runs": [
                {
                    "id": run.id,
                    "target_url": run.target_url,
                    "total": run.total_tests,
                    "passed": run.passed_tests,
                    "failed": run.failed_tests,
                    "status": run.status,
                    "created_at": run.created_at.isoformat()
                }
                for run in runs
            ]
        })

    @app.get("/api/test-runs/<int:run_id>")
    def get_test_run(run_id):

        run = db.session.get(TestRun, run_id)

        if not run:

            return jsonify({
                "status": "error",
                "message": "Test run not found"
            }), 404

        return jsonify({
            "status": "success",
            "run": {
                "id": run.id,
                "target_url": run.target_url,
                "total": run.total_tests,
                "passed": run.passed_tests,
                "failed": run.failed_tests,
                "status": run.status,
                "created_at": run.created_at.isoformat(),
                "results": [
                    {
                        "test_id": result.test_id,
                        "test_name": result.test_name,
                        "method": result.method,
                        "endpoint": result.endpoint,
                        "expected_status": result.expected_status,
                        "actual_status": result.actual_status,
                        "result": result.result,
                        "response_time": result.response_time,
                        "error_message": result.error_message,
                        "severity": result.severity,
                        "ai_analysis": result.ai_analysis
                    }
                    for result in run.results
                ]
            }
        })

    return app


app = create_app()


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5001,
        debug=True
    )