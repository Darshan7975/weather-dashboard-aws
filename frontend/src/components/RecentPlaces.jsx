export default function RecentPlaces({ places, onPick, onClear }) {
  if (places.length === 0) return null;

  return (
    <div className="recent">
      <span className="label">Recent</span>
      {places.map((p) => (
        <button key={`${p.latitude},${p.longitude}`} type="button" onClick={() => onPick(p)}>
          {p.name}
        </button>
      ))}
      <button type="button" className="clear" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}
