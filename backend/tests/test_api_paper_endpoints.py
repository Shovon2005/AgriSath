"""API contract tests for paper-aligned endpoints (LIME, conflicts, 6-stage workflow, experiments)."""


def test_predict_returns_lime_conflicts_and_workflow(client):
    payload = {
        "N": 90,
        "P": 42,
        "K": 43,
        "temperature": 21.0,
        "humidity": 82.0,
        "ph": 6.5,
        "rainfall": 202.0,
        "soil_moisture": 30.0,
        "soil_type": "Clay",
        "sunlight_exposure": 8.5,
        "wind_speed": 10.0,
        "co2_concentration": 435.0,
        "organic_matter": 3.2,
        "irrigation_frequency": 4,
        "crop_density": 12.0,
        "pest_pressure": 55.0,
        "fertilizer_usage": 180.0,
        "growth_stage": "Vegetative",
        "urban_area_proximity": 15.0,
        "water_source_type": "Canal",
        "frost_risk": 5.0,
        "water_usage_efficiency": 1.2,
    }
    resp = client.post("/api/v1/predict", json=payload)
    assert resp.status_code == 200
    data = resp.get_json()
    assert data["status"] == "success"
    pred = data["prediction"]
    adv = data["advisory"]
    assert pred["lime_explanation"] is not None
    assert "local_fidelity_r2" in pred["lime_explanation"]
    assert len(pred["xai_caveats"]) >= 3
    assert len(adv["workflow_stages"]) == 6
    assert isinstance(adv["conflict_flags"], list)
    assert "ml_assessment" in adv["soil"]
    assert "ml_prediction" in adv["irrigation"]
    assert "ml_prediction" in adv["fertilizer"]


def test_experiments_and_audit_endpoints(client):
    resp = client.get("/api/v1/experiments")
    assert resp.status_code == 200
    exp = resp.get_json()["experiments"]
    assert set(exp["modules"].keys()) == {"soil", "crop", "irrigation", "fertilizer"}
    assert "xai_evaluation" in exp

    audit_resp = client.get("/api/v1/experiments/audit")
    assert audit_resp.status_code == 200
    audit_data = audit_resp.get_json()
    assert audit_data["preprocessing"]["leakage_free_verified"] is True
