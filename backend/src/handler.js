import {
  getWeatherByCity,
  getWeatherByCoordinates,
  searchCities,
  HttpError,
} from "./weatherService.js";

function reply(statusCode, body, extraHeaders = {}) {
  return {
    statusCode,
    headers: { "Content-Type": "application/json", ...extraHeaders },
    body: JSON.stringify(body),
  };
}

// GET /api/cities?q=Mys   -> list of matching cities
async function citiesRoute(query) {
  const q = (query.q ?? "").trim();
  if (q.length < 2) return reply(200, []);
  if (q.length > 100) return reply(400, { message: "Search text is too long" });
  // Browsers may keep city lists for an hour, so we call the weather service less
  return reply(200, await searchCities(q), { "Cache-Control": "public, max-age=3600" });
}

// GET /api/weather?city=Mysuru
// GET /api/weather?lat=12.3&lon=76.6&name=Mysuru&country=India
async function weatherRoute(query) {
  if (query.lat !== undefined || query.lon !== undefined) {
    const latitude = Number(query.lat);
    const longitude = Number(query.lon);
    const valid =
      query.lat !== "" && query.lon !== "" &&
      Number.isFinite(latitude) && Number.isFinite(longitude) &&
      Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
    if (!valid) return reply(400, { message: "Latitude or longitude is not valid" });

    return reply(200, await getWeatherByCoordinates({
      name: (query.name || "Your location").slice(0, 100),
      country: (query.country ?? "").slice(0, 60),
      latitude,
      longitude,
    }));
  }

  const city = (query.city ?? "").trim();
  if (!city) return reply(400, { message: "City name is required" });
  if (city.length > 100) return reply(400, { message: "City name is too long" });
  return reply(200, await getWeatherByCity(city));
}

// AWS Lambda calls this function for every request
export async function handler(event) {
  const path = event.rawPath ?? "/api/weather";
  const query = event.queryStringParameters ?? {};

  try {
    if (path === "/api/cities") return await citiesRoute(query);
    return await weatherRoute(query);
  } catch (error) {
    if (error instanceof HttpError) return reply(error.status, { message: error.message });
    console.error(error); // goes to CloudWatch Logs
    return reply(500, { message: "Something went wrong on the server." });
  }
}
