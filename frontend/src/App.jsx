import { useEffect, useState } from "react";
import { fetchWeather } from "./api";
import { themeFor } from "./weatherInfo";
import { readStorage, writeStorage } from "./storage";
import SearchBar from "./components/SearchBar";
import UnitToggle from "./components/UnitToggle";
import RecentPlaces from "./components/RecentPlaces";
import CurrentWeather from "./components/CurrentWeather";
import Forecast from "./components/Forecast";

const REFRESH_MS = 10 * 60 * 1000; // refresh every 10 minutes
const MAX_RECENT = 5;

function samePlace(a, b) {
  return Math.abs(a.latitude - b.latitude) < 0.01 && Math.abs(a.longitude - b.longitude) < 0.01;
}

export default function App() {
  const [recents, setRecents] = useState(() => readStorage("weather.recent", []));
  const [unit, setUnit] = useState(() => readStorage("weather.unit", "C"));
  // place is what we show: the last recent city, or Bengaluru the first time
  const [place, setPlace] = useState(() => readStorage("weather.recent", [])[0] ?? { city: "Bengaluru" });
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Save settings when they change
  useEffect(() => writeStorage("weather.recent", recents), [recents]);
  useEffect(() => writeStorage("weather.unit", unit), [unit]);

  // Load weather when the place changes, then refresh every 10 minutes
  useEffect(() => {
    let stopped = false;

    async function load(showLoading) {
      if (showLoading) setLoading(true);
      try {
        const data = await fetchWeather(place);
        if (stopped) return;
        setWeather(data);
        setError("");
        if (!place.fromGps) rememberPlace(data);
      } catch (err) {
        if (!stopped) setError(err.message);
      } finally {
        if (!stopped) setLoading(false);
      }
    }

    load(true);
    const timer = setInterval(() => load(false), REFRESH_MS);
    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [place]);

  function rememberPlace(data) {
    const entry = {
      name: data.city,
      country: data.country,
      latitude: data.latitude,
      longitude: data.longitude,
    };
    setRecents((old) => [entry, ...old.filter((p) => !samePlace(p, entry))].slice(0, MAX_RECENT));
  }

  function useMyLocation() {
    if (!navigator.geolocation) {
      setError("Your browser does not support location.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setPlace({
          name: "Your location",
          country: "",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          fromGps: true,
        }),
      () => setError("Could not get your location. Please allow location access and try again.")
    );
  }

  const theme = themeFor(weather?.current.weatherCode);

  return (
    <div className={`app ${theme}`}>
      <div className="page">
        <div className="top">
          <SearchBar onSelect={setPlace} onUseLocation={useMyLocation} disabled={loading} />
          <UnitToggle unit={unit} onChange={setUnit} />
        </div>

        <RecentPlaces places={recents} onPick={setPlace} onClear={() => setRecents([])} />

        {error && <p className="error" role="alert">{error}</p>}
        {loading && !weather && <p className="status">Loading weather…</p>}

        {weather && (
          <>
            <CurrentWeather data={weather} unit={unit} />
            <Forecast days={weather.forecast} unit={unit} />
          </>
        )}
      </div>
    </div>
  );
}
