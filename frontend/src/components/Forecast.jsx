import { iconFor } from "../weatherInfo";
import { temp } from "../units";

function dayName(dateText, index) {
  if (index === 0) return "Today";
  return new Date(dateText + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" });
}

export default function Forecast({ days, unit }) {
  // Bars use °C values. Converting to °F keeps the same shape, so this is fine.
  const weekMin = Math.min(...days.map((d) => d.minTemp));
  const weekMax = Math.max(...days.map((d) => d.maxTemp));
  const range = weekMax - weekMin || 1;

  return (
    <section className="forecast">
      <h2>Next 7 days</h2>
      <ul>
        {days.map((day, index) => {
          const left = ((day.minTemp - weekMin) / range) * 100;
          const width = ((day.maxTemp - day.minTemp) / range) * 100;
          return (
            <li key={day.date}>
              <span className="day">{dayName(day.date, index)}</span>
              <span className="icon" title={day.condition}>{iconFor(day.weatherCode)}</span>
              <span className="rain">{day.rainChance}% rain</span>
              <span className="low">{temp(day.minTemp, unit)}</span>
              <span className="bar">
                <span className="fill" style={{ left: `${left}%`, width: `${Math.max(width, 4)}%` }} />
              </span>
              <span className="high">{temp(day.maxTemp, unit)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
