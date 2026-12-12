"""
Shared pytest fixtures for AgriSathi testing.
"""

import io
import json
import urllib.error

import shutil
from pathlib import Path

import pytest
from agrisathi.web.app import create_app


@pytest.fixture
def client():
    """Flask test client fixture."""
    app = create_app("testing")
    with app.test_client() as client:
        yield client



@pytest.fixture
def valid_farm_payload():
    """Standard valid input dictionary matching typical Rice conditions."""
    return {
        "N": 90,
        "P": 42,
        "K": 43,
        "temperature": 25.5,
        "humidity": 82.0,
        "ph": 6.5,
        "rainfall": 200.0,
        "soil_moisture": 30.0,
        "soil_type": "Loamy",
        "sunlight_exposure": 8.0,
        "wind_speed": 3.5,
        "co2_concentration": 400.0,
        "organic_matter": 4.0,
        "irrigation_frequency": 3,
        "crop_density": 15.0,
        "pest_pressure": 20.0,
        "fertilizer_usage": 100.0,
        "growth_stage": "Vegetative",
        "urban_area_proximity": 15.0,
        "water_source_type": "Groundwater",
        "frost_risk": 5.0,
        "water_usage_efficiency": 2.5,
    }


@pytest.fixture
def arid_farm_payload():
    """Arid / low-moisture farm conditions for chickpea or mothbeans."""
    return {
        "N": 40,
        "P": 60,
        "K": 80,
        "temperature": 18.0,
        "humidity": 25.0,
        "ph": 7.2,
        "rainfall": 40.0,
        "soil_moisture": 12.0,
        "soil_type": "Sandy",
        "sunlight_exposure": 10.0,
        "wind_speed": 5.0,
        "co2_concentration": 390.0,
        "organic_matter": 2.0,
        "irrigation_frequency": 1,
        "crop_density": 10.0,
        "pest_pressure": 15.0,
        "fertilizer_usage": 60.0,
        "growth_stage": "Seedling",
        "urban_area_proximity": 30.0,
        "water_source_type": "Canal",
        "frost_risk": 2.0,
        "water_usage_efficiency": 3.8,
    }


class _FakeResponse(io.BytesIO):
    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return False


@pytest.fixture
def open_meteo(monkeypatch):
    """Stub the Open-Meteo geocoding and forecast endpoints with deterministic payloads."""
    calls = []

    def fake_urlopen(req, timeout=None):
        url = req.full_url
        calls.append(url)
        if "geocoding" in url or "/search" in url:
            if "Nowhere" in url:
                body = {}
            else:
                body = {"results": [{"latitude": 22.57, "longitude": 88.36, "name": "Kolkata",
                                     "admin1": "West Bengal", "country": "India"}]}
        else:
            body = {
                "current": {"temperature_2m": 29.4, "relative_humidity_2m": 77.0,
                            "precipitation": 0.5, "wind_speed_10m": 10.8},
                "daily": {"precipitation_sum": [4.2, 0.0]},
            }
        return _FakeResponse(json.dumps(body).encode("utf-8"))

    monkeypatch.setattr("agrisathi.utils.weather.urllib.request.urlopen", fake_urlopen)
    return calls


@pytest.fixture
def open_meteo_down(monkeypatch):
    def failing_urlopen(req, timeout=None):
        raise urllib.error.URLError("offline")

    monkeypatch.setattr("agrisathi.utils.weather.urllib.request.urlopen", failing_urlopen)


FIXTURES_DIR = Path(__file__).parent / "fixtures"


@pytest.fixture(autouse=True)
def scenario_store(tmp_path, monkeypatch):
    """Point the scenario store at a temp copy of the test farm presets."""
    from agrisathi.config import Config
    from agrisathi.data.scenarios import reload_farm_scenarios

    path = tmp_path / "farm_scenarios.json"
    shutil.copy(FIXTURES_DIR / "farm_scenarios.json", path)
    monkeypatch.setattr(Config, "SCENARIOS_PATH", path)
    reload_farm_scenarios()
    yield path
    monkeypatch.undo()
    reload_farm_scenarios()
