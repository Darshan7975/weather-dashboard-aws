export default function UnitToggle({ unit, onChange }) {
  return (
    <div className="units" role="group" aria-label="Temperature unit">
      {["C", "F"].map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={unit === u}
          className={unit === u ? "on" : ""}
          onClick={() => onChange(u)}
        >
          °{u}
        </button>
      ))}
    </div>
  );
}
