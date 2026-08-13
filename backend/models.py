from datetime import datetime
from database import db


class TestRun(db.Model):
    __tablename__ = "test_runs"

    id = db.Column(db.Integer, primary_key=True)

    target_url = db.Column(db.String(500), nullable=False)

    total_tests = db.Column(db.Integer, default=0)
    passed_tests = db.Column(db.Integer, default=0)
    failed_tests = db.Column(db.Integer, default=0)

    status = db.Column(db.String(50), default="COMPLETED")

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    results = db.relationship(
        "TestResult",
        backref="test_run",
        cascade="all, delete-orphan"
    )


class TestResult(db.Model):
    __tablename__ = "test_results"

    id = db.Column(db.Integer, primary_key=True)

    run_id = db.Column(
        db.Integer,
        db.ForeignKey("test_runs.id"),
        nullable=False
    )

    test_id = db.Column(db.String(100), nullable=False)

    test_name = db.Column(db.String(500), nullable=False)

    method = db.Column(db.String(20), nullable=False)

    endpoint = db.Column(db.String(1000), nullable=False)

    expected_status = db.Column(db.Integer, nullable=False)

    actual_status = db.Column(db.Integer)

    result = db.Column(db.String(20), nullable=False)

    response_time = db.Column(db.Float)

    error_message = db.Column(db.Text)

    severity = db.Column(db.String(30))

    ai_analysis = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )