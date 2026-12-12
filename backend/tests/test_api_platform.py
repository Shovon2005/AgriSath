"""Tests for request IDs, the error envelope, /meta, history stats and deletes."""

from agrisathi.data.history import clear_history


def test_request_id_generated_and_echoed(client):
    res = client.get("/api/v1/health")
    assert res.headers.get("X-Request-ID")
    res = client.get("/api/v1/health", headers={"X-Request-ID": "abc123"})
    assert res.headers["X-Request-ID"] == "abc123"


def test_error_envelope_shape(client):
    res = client.get("/api/v1/does-not-exist")
    assert res.status_code == 404
    body = res.get_json()
    assert body["status"] == "error"
    assert body["error"] == "Not Found"
    assert body["message"]
    assert body["request_id"] == res.headers["X-Request-ID"]
    assert "details" in body


def test_validation_error_keeps_details(client):
    res = client.post("/api/v1/predict", json={"N": -5})
    assert res.status_code == 422
    body = res.get_json()
    assert body["status"] == "error"
    assert body["request_id"]


def test_meta_describes_service(client):
    body = client.get("/api/v1/meta").get_json()
    assert body["status"] == "success"
    assert body["crop_count"] >= 20
    assert body["modules"] == ["soil", "crop", "irrigation", "fertilizer"]
    assert "/api/v1/predict" in body["endpoints"]


def test_history_stats_and_deletes(client, valid_farm_payload):
    clear_history()
    empty = client.get("/api/v1/history/stats").get_json()["stats"]
    assert empty["total"] == 0

    for _ in range(2):
        assert client.post("/api/v1/predict", json=valid_farm_payload).status_code == 200
    stats = client.get("/api/v1/history/stats").get_json()["stats"]
    assert stats["total"] == 2
    assert stats["top_crops"][0]["count"] == 2
    assert 0 < stats["average_confidence"] <= 100

    first = client.get("/api/v1/history").get_json()["history"][0]["id"]
    assert client.delete(f"/api/v1/history/{first}").status_code == 200
    assert client.delete(f"/api/v1/history/{first}").status_code == 404
    assert client.get("/api/v1/history/stats").get_json()["stats"]["total"] == 1

    assert client.delete("/api/v1/history").status_code == 200
    assert client.get("/api/v1/history/stats").get_json()["stats"]["total"] == 0
