import { Link } from "react-router-dom";
import { Badge, MoodMix, ProgressRing } from "../../components/Bits.jsx";
import { adherenceRate, moodById, moodScore, todayProgress, wellnessScore } from "../../data.js";
import { useWellness } from "../../store.jsx";

const tone = { important: "important", watch: "watch", note: "note" };

export default function Overview() {
  const { profile, week, meds, privacy, alerts, adherence } = useWellness();
  const progress = todayProgress(meds);
  const history = adherence?.total ? adherence : adherenceRate();
  const score = wellnessScore(week, history.percent);
  const open = alerts.filter((alert) => !alert.acknowledged);
  const today = week.find((day) => day.today);

  return (
    <div className="page">
      <section className="card greet breathe">
        <div>
          <p className="eyebrow">Family view</p>
          <h1>{profile.name}’s week, gently</h1>
          <p className="lead">A calm summary for {profile.contactName}. Scores are reflections, not diagnoses.</p>
        </div>
        <ProgressRing value={score} sub="wellness" tone="lavender" />
      </section>
      <div className="grid-3">
        <article className="card">
          <p className="eyebrow">Wellness summary</p>
          {privacy.shareMood ? (
            <>
              <h2>{moodById(today.mood).label} today</h2>
              <p className="stat-value small">{moodScore(week)}</p>
              <p className="muted">Weekly emotional score, from check-ins.</p>
              <MoodMix days={week} />
            </>
          ) : (
            <div className="lock">
              <h2>Mood details are private</h2>
              <p className="muted">{profile.name} has turned off sharing for now.</p>
            </div>
          )}
        </article>
        <article className="card">
          <p className="eyebrow">Medication summary</p>
          <h2>
            {progress.taken} of {progress.total} taken today
          </h2>
          <p className="muted">{progress.missed ? `${progress.missed} missed` : "Nothing missed today."}</p>
          <ProgressRing value={history.percent} sub="30 days" />
          <p className="muted">
            {history.full} of {history.total} recent days were complete.
          </p>
        </article>
        <article className="card">
          <p className="eyebrow">Alerts</p>
          {open.length === 0 ? <p>All clear. Nothing needs you right now.</p> : null}
          <ul className="plain">
            {open.slice(0, 3).map((alert) => (
              <li key={alert.id} className="spread">
                <span>{alert.title}</span>
                <Badge tone={tone[alert.severity]}>{alert.severity}</Badge>
              </li>
            ))}
          </ul>
          <Link className="btn btn-soft" to="/parent/alerts">
            Open alerts
          </Link>
        </article>
      </div>
    </div>
  );
}
