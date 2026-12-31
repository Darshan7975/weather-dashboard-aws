import { useEffect, useState } from "react";
import { fetchCities } from "../api";

export default function SearchBar({ onSelect, onUseLocation, disabled }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState({ query: "", list: [] }); // list belongs to this query
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const query = text.trim();
  // Only use the list if it was loaded for the text that is in the box now
  const suggestions = result.query === query ? result.list : [];
  const showList = open && suggestions.length > 0;
  const showEmpty = open && result.query === query && result.list.length === 0;

  // Wait 300 ms after the last key press, then ask the backend for cities
  useEffect(() => {
    if (query.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const list = await fetchCities(query, controller.signal);
        setResult({ query, list });
        setActiveIndex(-1);
      } catch (error) {
        if (error.name !== "AbortError") setResult({ query, list: [] });
      }
    }, 300);
    return () => {
      clearTimeout(timer); // cancel the old timer
      controller.abort(); // cancel the old request
    };
  }, [query]);

  function choose(city) {
    onSelect({
      name: city.name,
      country: city.country,
      latitude: city.latitude,
      longitude: city.longitude,
    });
    setText("");
    setOpen(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (activeIndex >= 0) choose(suggestions[activeIndex]);
    else if (suggestions.length > 0) choose(suggestions[0]);
    else if (query) {
      onSelect({ city: query }); // let the backend find the city by name
      setText("");
      setOpen(false);
    }
  }

  function handleKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <form className="search" onSubmit={handleSubmit} role="search">
      <div className="combo">
        <input
          type="text"
          role="combobox"
          aria-label="City name"
          aria-expanded={showList}
          aria-controls="city-list"
          aria-autocomplete="list"
          aria-activedescendant={activeIndex >= 0 ? `city-option-${activeIndex}` : undefined}
          autoComplete="off"
          placeholder="Search a city"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
        />

        {showList && (
          <ul id="city-list" role="listbox">
            {suggestions.map((city, i) => (
              <li
                key={city.id}
                id={`city-option-${i}`}
                role="option"
                aria-selected={i === activeIndex}
                className={i === activeIndex ? "active" : ""}
                // onMouseDown runs before the input loses focus, so the click is not lost
                onMouseDown={(e) => {
                  e.preventDefault();
                  choose(city);
                }}
              >
                <span className="name">{city.name}</span>
                <span className="where">{[city.admin1, city.country].filter(Boolean).join(", ")}</span>
              </li>
            ))}
          </ul>
        )}
        {showEmpty && <p className="no-match">No cities found</p>}
      </div>

      <button type="submit" disabled={disabled}>Search</button>
      <button
        type="button"
        className="icon-btn"
        onClick={onUseLocation}
        disabled={disabled}
        title="Use my location"
        aria-label="Use my location"
      >
        📍
      </button>
    </form>
  );
}
