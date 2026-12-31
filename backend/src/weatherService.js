import { describe } from "./weatherCodes.js";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

// An error that carries an HTTP status code (404, 502, ...)
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function getJson(url) {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(5000) });
  } catch {
    throw new HttpError(502, "Weather service is not reachable. Please try again later.");
  }
  if (!response.ok) {
    throw new HttpError(502, "Weather service returned an error. Please try again later.");
  }
  return response.json();
}

async function geocode(name, count) {
  const params = new URLSearchParams({ name, count: String(count), language: "en", format: "json" });
  const body = await getJson(`${GEO_URL}?${params}`);
  return body.results ?? [];
}

// Feature: city suggestions while typing
export async function searchCities(query) {
  const places = await geocode(query, 5);
  return places.map((p) => ({
    id: p.id ?? `${p.latitude},${p.longitude}`,
    name: p.name,
    admin1: p.admin1 ?? "", // state or region
    country: p.country ?? "",
    latitude: p.latitude,
    longitude: p.longitude,
  }));
}

// Weather by city name (used when the user presses Enter without picking a suggestion)
export async function getWeatherByCity(city) {
  const places = await geocode(city, 1);
  if (places.length === 0) {
    throw new HttpError(404, `City not found: ${city}`);
  }
  const place = places[0];
  return buildWeather({
    name: place.name,
    country: place.country ?? "",
    latitude: place.latitude,
    longitude: place.longitude,
  });
}

// Weather by coordinates (used for a picked suggestion and for "my location")
export async function getWeatherByCoordinates(place) {
  return buildWeather(place);
}

async function buildWeather(place) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    timezone: "auto",
    forecast_days: "7",
  });
  const data = await getJson(`${FORECAST_URL}?${params}`);

  const cur = data.current;
  const daily = data.daily;

  // Same JSON shape as the Java version
  return {
    city: place.name,
    country: place.country,
    latitude: place.latitude,
    longitude: place.longitude,
    current: {
      temperature: cur.temperature_2m,
      feelsLike: cur.apparent_temperature,
      humidity: cur.relative_humidity_2m,
      windSpeed: cur.wind_speed_10m,
      weatherCode: cur.weather_code,
      condition: describe(cur.weather_code),
      time: cur.time,
    },
    forecast: daily.time.map((date, i) => ({
      date,
      maxTemp: daily.temperature_2m_max[i],
      minTemp: daily.temperature_2m_min[i],
      rainChance: daily.precipitation_probability_max[i] ?? 0,
      weatherCode: daily.weather_code[i],
      condition: describe(daily.weather_code[i]),
    })),
  };
}
