async function errorMessage(res) {
  try {
    const data = await res.json();
    if (data.message) return data.message;
  } catch {
    // response had no JSON
  }
  return "Could not load weather. Please try again.";
}

// place is either { city } or { name, country, latitude, longitude }
export async function fetchWeather(place) {
  const params = new URLSearchParams();
  if (place.city) {
    params.set("city", place.city);
  } else {
    params.set("lat", place.latitude);
    params.set("lon", place.longitude);
    params.set("name", place.name ?? "");
    params.set("country", place.country ?? "");
  }

  const res = await fetch(`/api/weather?${params}`);
  if (!res.ok) throw new Error(await errorMessage(res));
  return res.json();
}

// City suggestions while typing
export async function fetchCities(query, signal) {
  const res = await fetch(`/api/cities?q=${encodeURIComponent(query)}`, { signal });
  if (!res.ok) return [];
  return res.json();
}
