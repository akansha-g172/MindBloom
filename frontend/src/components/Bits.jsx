import { moodById } from "../data.js";

export function ProgressRing({ value, sub = "today", tone = "teal" }) {
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const safe = Math.max(0, Math.min(100, value));
  const offset = circumference - (safe / 100) * circumference;
  return (
    <div className="ring-wrap">
      <svg viewBox="0 0 120 120" className="ring" role="img" aria-label={`${safe}% ${sub}`}>
        <circle cx="60" cy="60" r={radius} className="ring-track" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          className={`ring-value ${tone}`}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
        <text x="60" y="58" textAnchor="middle" className="ring-num">
          {safe}%
        </text>
        <text x="60" y="76" textAnchor="middle" className="ring-sub">
          {sub}
        </text>
      </svg>
    </div>
  );
}

export function WeekChart({ days }) {
  const width = 360;
  const height = 188;
  const inner = 118;
  const gap = (width - 36) / days.length;
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="chart" role="img" aria-label="Weekly mood chart">
        {days.map((day, index) => {
          const bar = (day.intensity / 5) * inner;
          const x = 18 + index * gap + 6;
          const y = 16 + inner - bar;
          return (
            <g key={day.id}>
              <rect x={x} y={y} width={gap - 18} height={bar} rx="12" fill={moodById(day.mood).color} />
              <text x={x + (gap - 18) / 2} y={height - 10} textAnchor="middle" className="chart-label">
                {day.label}
              </text>
            </g>
          );
        })}
      </svg>
      <ul className="sr">
        {days.map((day) => (
          <li key={day.id}>
            {day.label}: {moodById(day.mood).label}, intensity {day.intensity} of 5
          </li>
        ))}
      </ul>
    </div>
  );
}

export function LineChart({ points, label }) {
  const width = 360;
  const height = 188;
  const coords = points.map((point, index) => {
    const x = 28 + (index * (width - 56)) / Math.max(points.length - 1, 1);
    const y = 20 + (1 - (point.value - 30) / 70) * 120;
    return { ...point, x, y };
  });
  const line = coords.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");
  const area = `${line} L ${coords[coords.length - 1].x} 148 L ${coords[0].x} 148 Z`;
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="chart" role="img" aria-label={label}>
        <path d={area} className="area" />
        <path d={line} className="line" />
        {coords.map((point) => (
          <g key={point.label}>
            <circle cx={point.x} cy={point.y} r="5" className="dot" />
            <text x={point.x} y={height - 10} textAnchor="middle" className="chart-label">
              {point.label}
            </text>
          </g>
        ))}
      </svg>
      <ul className="sr">
        {points.map((point) => (
          <li key={point.label}>
            {point.label}: {point.value}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MoodMix({ days }) {
  const total = days.length || 1;
  const groups = ["happy", "calm", "neutral", "stressed", "sad", "angry"]
    .map((id) => ({ mood: moodById(id), count: days.filter((day) => day.mood === id).length }))
    .filter((group) => group.count);
  return (
    <div>
      <div className="mix-bar" aria-hidden="true">
        {groups.map((group) => (
          <span key={group.mood.id} style={{ width: `${(group.count / total) * 100}%`, background: group.mood.color }} />
        ))}
      </div>
      <ul className="mix-legend">
        {groups.map((group) => (
          <li key={group.mood.id}>
            <i style={{ background: group.mood.color }} />
            {group.mood.label} · {group.count}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MonthGrid({ cells, caption }) {
  const labels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return (
    <div>
      <p className="eyebrow">{caption}</p>
      <div className="cal-head">
        {labels.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="cal">
        {cells.map((cell, index) => (
          <span key={`${cell.day}-${index}`} className={`cal-day ${cell.level}`}>
            {cell.day || ""}
            <span className="sr">{cell.level}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Toggle({ id, label, hint, checked, onChange }) {
  return (
    <div className="toggle-row">
      <div>
        <label htmlFor={id}>{label}</label>
        {hint ? <p className="muted">{hint}</p> : null}
      </div>
      <button id={id} type="button" role="switch" aria-checked={checked} className={checked ? "switch on" : "switch"} onClick={() => onChange(!checked)}>
        <span />
      </button>
    </div>
  );
}

export function Badge({ tone, children }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}
