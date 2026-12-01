import { useState } from "react";
import { WeekChart } from "../../components/Bits.jsx";
import { insights, INTENSITY, MOODS, moodScore } from "../../data.js";
import { useWellness } from "../../store.jsx";

export default function Mood() {
  const { week, dispatch, saveMood } = useWellness();
  const today = week.find((day) => day.today) || week[week.length - 1];
  const [mood, setMood] = useState(today.mood);
  const [intensity, setIntensity] = useState(today.intensity);
  const [reflection, setReflection] = useState(today.reflection || "");
  const selected = MOODS.find((item) => item.id === mood);

  async function save(event) {
    event.preventDefault();
    try {
      await saveMood(mood, intensity, reflection);
    } catch (error) {
      dispatch({ type: "toast", message: error.message });
    }
  }

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Mood tracking</p>
        <h1>How is today sitting with you?</h1>
        <p className="lead">Pick a feeling, then how strong it is. A sentence is optional.</p>
      </header>
      <form className="stack" onSubmit={save}>
        <div className="mood-grid" role="radiogroup" aria-label="Mood">
          {MOODS.map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={mood === item.id}
              className={mood === item.id ? "mood-btn is-on" : "mood-btn"}
              onClick={() => setMood(item.id)}
            >
              <span className="emoji" style={{ background: item.color }}>
                {item.emoji}
              </span>
              {item.label}
            </button>
          ))}
        </div>
        <label className="field">
          Intensity · {INTENSITY[intensity - 1]}
          <input
            className="slider"
            type="range"
            min="1"
            max="5"
            value={intensity}
            aria-valuetext={`${INTENSITY[intensity - 1]}, ${intensity} of 5`}
            onChange={(event) => setIntensity(Number(event.target.value))}
          />
        </label>
        <p className="face-lg" style={{ transform: `scale(${0.92 + intensity * 0.04})`, background: selected.color }} aria-hidden="true">
          {selected.emoji}
        </p>
        <label className="field">
          Daily reflection
          <textarea value={reflection} onChange={(event) => setReflection(event.target.value)} rows="4" placeholder="What should today remember?" />
        </label>
        <button className="btn btn-primary" type="submit">
          Save today’s check-in
        </button>
      </form>
      <section className="card">
        <div className="spread">
          <div>
            <p className="eyebrow">This week</p>
            <h2>Emotional trend</h2>
          </div>
          <p className="stat-value small">{moodScore(week)}</p>
        </div>
        <WeekChart days={week} />
        <ul className="plain insight-list">
          {insights(week).map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
