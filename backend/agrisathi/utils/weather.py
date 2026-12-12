"""
Weather client for AgriSathi.

Fetches current conditions and a short precipitation forecast from Open-Meteo.
There is no offline fallback: if the location cannot be resolved or the service
is unreachable, WeatherUnavailableError is raised.
"""

from typing import Dict, Any, Optional
import urllib.request
import urllib.parse
import json
from agrisathi.config import Config
from agrisathi.core.exceptions import WeatherUnavailableError
from agrisathi.utils.logger import get_logger

logger = get_logger("agrisathi.utils.weather")


def geocode_location(location_name: str, timeout: float = 3.0) -> Optional[Dict[str, float]]:
    """Resolve location name to latitude and longitude using Open-Meteo Geocoding API."""
    if not location_name or not location_name.strip():
        return None

    try:
        query = urllib.parse.urlencode({"name": location_name.strip(), "count": 1, "language": "en", "format": "json"})
        url = f"{Config.GEOCODING_API_BASE_URL}?{query}"
        req = urllib.request.Request(url, headers={"User-Agent": "AgriSathi"})
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            results = data.get("results")
            if results and len(results) > 0:
                loc = results[0]
                return {
                    "latitude": float(loc["latitude"]),
                    "longitude": float(loc["longitude"]),
                    "name": loc.get("name", location_name),
                    "country": loc.get("country", ""),
                    "admin1": loc.get("admin1", ""),
                }
    except Exception as e:
        logger.debug("Geocoding lookup failed for '%s': %s", location_name, e)
    return None


def _require(current: Dict[str, Any], key: str) -> float:
    value = current.get(key)
    if value is None:
        raise WeatherUnavailableError(f"Weather service response is missing '{key}'.")
    return float(value)


def fetch_weather_data(
    location: str = "",
    latitude: Optional[float] = None,
    longitude: Optional[float] = None,
    timeout: float = 5.0,
) -> Dict[str, Any]:
    """
    Fetch current weather and the 24 h rainfall forecast from Open-Meteo.

    Coordinates take precedence; otherwise the location name is geocoded.
    Raises WeatherUnavailableError when nothing can be resolved or fetched.
    """
    name = (location or "").strip()
    lat, lon = latitude, longitude
    resolved_name = name

    if lat is None or lon is None:
        geo = geocode_location(name, timeout=timeout) if name else None
        if not geo:
            raise WeatherUnavailableError(
                "Could not resolve a location. Provide a place name or latitude/longitude."
            )
        lat, lon = geo["latitude"], geo["longitude"]
        resolved_name = ", ".join(p for p in (geo["name"], geo.get("admin1"), geo.get("country")) if p)

    params = urllib.parse.urlencode({
        "latitude": lat,
        "longitude": lon,
        "current": "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m",
        "daily": "precipitation_sum",
        "timezone": "auto",
        "forecast_days": 2,
    })
    url = f"{Config.WEATHER_API_BASE_URL}?{params}"
    req = urllib.request.Request(url, headers={"User-Agent": "AgriSathi"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except Exception as exc:
        logger.warning("Live weather fetch failed: %s", exc)
        raise WeatherUnavailableError("The weather service is unreachable.") from exc

    current = data.get("current") or {}
    precip_sums = (data.get("daily") or {}).get("precipitation_sum") or []

    return {
        "status": "online",
        "source": "Open-Meteo",
        "location": resolved_name or f"{lat}, {lon}",
        "latitude": lat,
        "longitude": lon,
        "temperature": round(_require(current, "temperature_2m"), 1),
        "humidity": round(_require(current, "relative_humidity_2m"), 1),
        "rainfall": round(_require(current, "precipitation") * 24.0, 1),
        "wind_speed": round(_require(current, "wind_speed_10m") / 3.6, 1),  # km/h -> m/s
        "expected_rainfall_24h": round(float(precip_sums[0]), 1) if precip_sums else 0.0,
    }
