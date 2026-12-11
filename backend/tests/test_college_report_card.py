"""Tests for the College Project Report Card PDF generator and API endpoints."""

from agrisathi.reports.college_report_card import (
    collect_verified_project_snapshot,
    generate_college_report_card_pdf,
)


def test_collect_snapshot_counts():
    snap = collect_verified_project_snapshot()
    assert snap["backend_py_files"] >= 50
    assert snap["frontend_ts_files"] >= 50
    assert snap["api_routes_count"] >= 20
    assert "modules" in snap["experiments"]


def test_generate_college_report_card_pdf_bytes():
    pdf_bytes = generate_college_report_card_pdf(
        institution="Test Engineering College",
        student_names="Sayan Ghosh",
        roll_numbers="CSE-001",
    )
    assert pdf_bytes.startswith(b"%PDF")
    assert len(pdf_bytes) > 10000


def test_college_report_card_endpoints(client):
    snap_resp = client.get("/api/v1/college-report-card/snapshot")
    assert snap_resp.status_code == 200
    assert snap_resp.get_json()["status"] == "success"

    pdf_resp = client.get("/api/v1/college-report-card?institution=TestInst")
    assert pdf_resp.status_code == 200
    assert pdf_resp.mimetype == "application/pdf"
    assert pdf_resp.data.startswith(b"%PDF")
