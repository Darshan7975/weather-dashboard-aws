import test from "node:test";
import assert from "node:assert/strict";
import { handler } from "../src/handler.js";

// Fake answers from Open-Meteo, so tests do not need internet
const fakeGeo = { results: [{ name: "Mysuru", country: "India", latitude: 12.3, longitude: 76.6 }] };
const fakeForecast = {
  current: {
    time: "2026-12-20T14:30",
    temperature_2m: 27.4,
    apparent_temperature: 28.1,
    relative_humidity_2m: 55,
    weather_code: 2,
    wind_speed_10m: 9.5,
  },
  daily: {
    time: ["2026-12-20", "2026-12-21"],
    weather_code: [2, 61],
    temperature_2m_max: [30, 29],
    temperature_2m_min: [18, 19],
    precipitation_probability_max: [10, null],
  },
};

function mockFetch(geoBody) {
  globalThis.fetch = async (url) => ({
    ok: true,
    json: async () => (String(url).includes("geocoding") ? geoBody : fakeForecast),
  });
}

test("returns weather for a known city", async () => {
  mockFetch(fakeGeo);
  const result = await handler({ queryStringParameters: { city: "Mysuru" } });
  const body = JSON.parse(result.body);

  assert.equal(result.statusCode, 200);
  assert.equal(body.city, "Mysuru");
  assert.equal(body.current.condition, "Partly cloudy");
  assert.equal(body.forecast.length, 2);
  assert.equal(body.forecast[1].condition, "Light rain");
  assert.equal(body.forecast[1].rainChance, 0); // null becomes 0
});

test("returns 400 when city is missing", async () => {
  const result = await handler({ queryStringParameters: null });
  assert.equal(result.statusCode, 400);
});

test("returns 404 when city does not exist", async () => {
  mockFetch({});
  const result = await handler({ queryStringParameters: { city: "Nowhereville" } });
  assert.equal(result.statusCode, 404);
  assert.match(JSON.parse(result.body).message, /City not found/);
});

test("returns 502 when the weather service is down", async () => {
  globalThis.fetch = async () => {
    throw new Error("network down");
  };
  const result = await handler({ queryStringParameters: { city: "Mysuru" } });
  assert.equal(result.statusCode, 502);
});

// ---------- city suggestions ----------
const fakeCities = {
  results: [
    { id: 1, name: "Mysuru", admin1: "Karnataka", country: "India", latitude: 12.3, longitude: 76.6 },
    { id: 2, name: "Mysore", admin1: "Karnataka", country: "India", latitude: 12.29, longitude: 76.64 },
  ],
};

test("cities: returns a list of suggestions", async () => {
  mockFetch(fakeCities);
  const result = await handler({ rawPath: "/api/cities", queryStringParameters: { q: "Mys" } });
  const list = JSON.parse(result.body);

  assert.equal(result.statusCode, 200);
  assert.equal(list.length, 2);
  assert.equal(list[0].admin1, "Karnataka");
});

test("cities: very short text gives an empty list", async () => {
  const result = await handler({ rawPath: "/api/cities", queryStringParameters: { q: "M" } });
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), []);
});

// ---------- weather by coordinates ----------
test("weather by coordinates uses the name we send", async () => {
  mockFetch(fakeGeo);
  const result = await handler({
    rawPath: "/api/weather",
    queryStringParameters: { lat: "12.3", lon: "76.6", name: "Mysuru", country: "India" },
  });
  const body = JSON.parse(result.body);

  assert.equal(result.statusCode, 200);
  assert.equal(body.city, "Mysuru");
  assert.equal(body.latitude, 12.3);
});

test("weather by coordinates rejects wrong numbers", async () => {
  const result = await handler({
    rawPath: "/api/weather",
    queryStringParameters: { lat: "abc", lon: "76.6" },
  });
  assert.equal(result.statusCode, 400);
});
