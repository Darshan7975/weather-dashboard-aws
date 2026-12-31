import { iconFor } from "../weatherInfo";
import { temp, wind } from "../units";

export default function CurrentWeather({ data, unit }) {
  const { current } = data;
  const localTime = current.time.split("T")[1]; // "14:30"

  return (
    <section className="current">
      <h1>
        {data.city}
        {data.country && <span className="country">, {data.country}</span>}
      </h1>
      <p className="local-time">Local time {localTime}</p>

      <div className="temp-row">
        <span className="icon" aria-hidden="true">{iconFor(current.weatherCode)}</span>
        <span className="temp">{temp(current.temperature, unit)}</span>
      </div>
      <p className="condition">{current.condition}</p>

      <dl className="details">
        <div>
          <dt>Feels like</dt>
          <dd>{temp(current.feelsLike, unit)}</dd>
        </div>
        <div>
          <dt>Humidity</dt>
          <dd>{current.humidity}%</dd>
        </div>
        <div>
          <dt>Wind</dt>
          <dd>{wind(current.windSpeed, unit)}</dd>
        </div>
      </dl>
    </section>
  );
}
