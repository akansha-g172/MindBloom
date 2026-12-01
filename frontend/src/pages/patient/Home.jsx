import { Link } from "react-router-dom";
import { Bloom } from "../../components/Icons.jsx";
import { Badge, ProgressRing } from "../../components/Bits.jsx";
import { greeting, moodById, todayLabel, todayProgress } from "../../data.js";
import { useWellness } from "../../store.jsx";

const statusTone = { taken: "ok", missed: "miss", pending: "wait" };
const statusLabel = { taken: "Taken", missed: "Missed", pending: "Upcoming" };

export default function Home() {
  const { profile, week, meds, messages, streak } = useWellness();
  const today = week.find((day) => day.today) || week[week.length - 1] || { mood: "neutral", reflection: "", logged: false };
  const mood = moodById(today.mood);
  const progress = todayProgress(meds);
  const next = meds.find((med) => med.status === "pending") || meds.find((med) => med.status === "missed");
  const companion = [...messages].reverse().find((message) => message.role === "assistant");

  return (
    <div className="page">
      <section className="card greet breathe">
        <div>
          <p className="eyebrow">{todayLabel()}</p>
          <h1>{greeting(profile.name)}</h1>
          <p className="lead">Your quiet corner is ready. Nothing here needs to be perfect.</p>
        </div>
        <Bloom />
      </section>
      <div className="grid-home">
        <article className="card">
          <p className="eyebrow">Current mood</p>
          <div className="spread">
            <div className="row">
              <span className="face" style={{ background: mood.color }} aria-hidden="true">
                {mood.emoji}
              </span>
              <div>
                <h2>{today?.logged === false ? "No check-in yet" : mood.label}</h2>
                <p className="muted">{today?.logged === false ? "A feeling is enough. Words can wait." : today.reflection || "A feeling is enough. Words can wait."}</p>
              </div>
            </div>
          </div>
          <Link className="btn btn-soft" to="/mood">
            Update today’s feeling
          </Link>
        </article>
        <article className="card streak-card">
          <p className="eyebrow">Wellness streak</p>
          <p className="stat-value">{streak}</p>
          <h2>mornings in a row</h2>
          <p className="muted">Showing up counts, even on the quiet days.</p>
        </article>
        <article className="card companion-card">
          <p className="eyebrow">AI companion</p>
          <h2>Bloom is here</h2>
          <p className="muted">“{companion?.text}”</p>
          <Link className="btn btn-primary" to="/chat">
            Open chat
          </Link>
        </article>
        <article className="card med-home">
          <div className="spread">
            <div>
              <p className="eyebrow">Today’s medication</p>
              <h2>
                {progress.taken} of {progress.total} taken
              </h2>
              <p className="muted">{progress.missed ? `${progress.missed} missed` : "No missed doses right now."}</p>
            </div>
            <ProgressRing value={progress.percent} />
          </div>
          <ul className="plain">
            {meds.map((med) => (
              <li key={med.id} className="spread">
                <span>
                  {med.name}
                  <small className="muted"> · {med.time}</small>
                </span>
                <Badge tone={statusTone[med.status]}>{statusLabel[med.status]}</Badge>
              </li>
            ))}
          </ul>
          <div className="reminder">
            <p className="eyebrow">Upcoming reminder</p>
            {next ? (
              <p>
                <strong>{next.name}</strong>
                {next.status === "missed" ? ` at ${next.time} is still open.` : ` at ${next.time}.`}
              </p>
            ) : (
              <p>All of today’s doses are marked taken.</p>
            )}
          </div>
          <Link className="btn btn-ghost" to="/medications">
            Review reminders
          </Link>
        </article>
      </div>
    </div>
  );
}
