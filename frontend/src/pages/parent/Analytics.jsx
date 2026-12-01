import { LineChart, MoodMix, WeekChart } from "../../components/Bits.jsx";
import { insights, monthTrend, moodById, moodScore } from "../../data.js";
import { useWellness } from "../../store.jsx";

export default function Analytics() {
  const { week, privacy, profile } = useWellness();
  const trend = monthTrend.map((point, index) => (index === monthTrend.length - 1 ? { ...point, value: moodScore(week) } : point));

  if (!privacy.shareMood) {
    return (
      <div className="page">
        <section className="card lock">
          <p className="eyebrow">Mood analytics</p>
          <h1>Shared when {profile.name} is ready</h1>
          <p className="lead">Mood trends stay hidden while sharing is off. Medication care is still available.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Mood analytics</p>
        <h1>How the feelings moved</h1>
        <p className="lead">Observations for the family. They are not a clinical reading.</p>
      </header>
      <div className="grid-2">
        <section className="card">
          <h2>This week</h2>
          <WeekChart days={week} />
        </section>
        <section className="card">
          <h2>This month</h2>
          <LineChart points={trend} label="Monthly emotional score" />
        </section>
      </div>
      <section className="card">
        <h2>Weekly emotional status</h2>
        <MoodMix days={week} />
      </section>
      <section className="stack">
        {insights(week).map((line) => (
          <article key={line} className="card insight">
            <p className="eyebrow">Observation</p>
            <p>{line}</p>
          </article>
        ))}
      </section>
      <section className="card">
        <h2>Check-in notes</h2>
        {privacy.shareReflections ? (
          <ul className="plain">
            {week
              .filter((day) => day.reflection)
              .map((day) => (
                <li key={day.id}>
                  <strong>{day.label}</strong> · {moodById(day.mood).label}: {day.reflection}
                </li>
              ))}
          </ul>
        ) : (
          <p className="muted">Written reflections are private. You can still see the feeling and its strength.</p>
        )}
      </section>
    </div>
  );
}
