"""
Unit tests for Weather Client and Historical Prediction Persistence (Phase 7).
Verifies the weather client, SQLite prediction storage, querying, and filtering.
"""

import pytest

from agrisathi.core.exceptions import WeatherUnavailableError
from agrisathi.utils.weather import fetch_weather_data
from agrisathi.data.history import (
    save_prediction_record,
    get_recent_predictions,
    get_prediction_by_id,
    clear_history,
)


def test_weather_by_location(open_meteo):
    data = fetch_weather_data(location="Kolkata")
    assert data["status"] == "online"
    assert data["location"] == "Kolkata, West Bengal, India"
    assert data["temperature"] == 29.4
    assert data["humidity"] == 77.0
    assert data["wind_speed"] == 3.0  # 10.8 km/h -> m/s
    assert data["expected_rainfall_24h"] == 4.2


def test_weather_unresolvable_location_raises(open_meteo):
    with pytest.raises(WeatherUnavailableError):
        fetch_weather_data(location="Nowhere")


def test_weather_blank_location_raises():
    with pytest.raises(WeatherUnavailableError):
        fetch_weather_data(location="  ")


def test_weather_service_down_raises(open_meteo_down):
    with pytest.raises(WeatherUnavailableError):
        fetch_weather_data(latitude=10.0, longitude=20.0)


def test_history_save_and_retrieve(valid_farm_payload):
    clear_history()

    sample_prediction = {
        "recommended_crop": "rice",
        "confidence": 94.5,
    }
    sample_advisory = {
        "soil": {"status": "Good", "fertility_class": "High", "score": 90},
        "irrigation": {"priority": "Low", "water_quantity_litres": 0},
        "fertilizer": {"recommendations": ["Apply Urea"]},
        "risks": {"risks": ["Low risk"]},
    }

    rec_id = save_prediction_record(valid_farm_payload, sample_prediction, sample_advisory)
    assert rec_id > 0

    recent = get_recent_predictions(limit=10)
    assert len(recent) == 1
    assert recent[0]["crop"] == "Rice"
    assert recent[0]["confidence"] == 94.5
    assert recent[0]["fertility_class"] == "High"

    # Fetch by ID
    single = get_prediction_by_id(rec_id)
    assert single is not None
    assert single["id"] == rec_id
    assert single["crop"] == "Rice"
    assert "inputs" in single
    assert single["inputs"]["N"] == 90


def test_history_filter_by_crop(valid_farm_payload):
    clear_history()

    pred_rice = {"recommended_crop": "rice", "confidence": 90.0}
    pred_maize = {"recommended_crop": "maize", "confidence": 85.0}
    advisory = {"soil": {}, "irrigation": {}, "fertilizer": {}, "risks": {}}

    save_prediction_record(valid_farm_payload, pred_rice, advisory)
    save_prediction_record(valid_farm_payload, pred_maize, advisory)

    rice_recs = get_recent_predictions(crop_filter="rice")
    assert len(rice_recs) == 1
    assert rice_recs[0]["crop"] == "Rice"

    maize_recs = get_recent_predictions(crop_filter="maize")
    assert len(maize_recs) == 1
    assert maize_recs[0]["crop"] == "Maize"


def test_api_weather_and_history(client, valid_farm_payload, open_meteo):
    # Test weather endpoint
    resp_w = client.get("/api/v1/weather?location=Delhi")
    assert resp_w.status_code == 200
    data_w = resp_w.get_json()
    assert "weather" in data_w
    assert "temperature" in data_w["weather"]

    # Test history endpoint
    resp_h = client.get("/api/v1/history")
    assert resp_h.status_code == 200
    data_h = resp_h.get_json()
    assert "history" in data_h


def test_history_detail_and_pdf_via_api(client, valid_farm_payload):
    clear_history()
    res_post = client.post("/api/v1/predict", json=valid_farm_payload)
    assert res_post.status_code == 200

    recent = get_recent_predictions(limit=1)
    assert len(recent) == 1
    rec_id = recent[0]["id"]

    detail = client.get(f"/api/v1/history/{rec_id}")
    assert detail.status_code == 200
    record = detail.get_json()["record"]
    summary = record["advisory_summary"]
    assert summary["soil_details"]["fertility_class"]
    assert "irrigation_details" in summary
    assert "fertilizer_details" in summary

    # A stored record's inputs can be replayed into the PDF endpoint.
    res_pdf = client.post("/api/v1/report", json=record["inputs"])
    assert res_pdf.status_code == 200
    assert res_pdf.mimetype == "application/pdf"
    assert res_pdf.data.startswith(b"%PDF-")


def test_history_sqlite_closed_connections(valid_farm_payload):
    # Verify multiple writes and reads execute cleanly without file lock contention
    clear_history()
    sample_pred = {"recommended_crop": "rice", "confidence": 91.0}
    sample_adv = {"soil": {}, "irrigation": {}, "fertilizer": {}, "risks": {}}

    for i in range(15):
        save_prediction_record(valid_farm_payload, sample_pred, sample_adv)
        recs = get_recent_predictions(limit=5)
        assert len(recs) == min(i + 1, 5)
