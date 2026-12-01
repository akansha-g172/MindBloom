import { Badge, ProgressRing } from "../../components/Bits.jsx";
import { todayProgress } from "../../data.js";
import { useWellness } from "../../store.jsx";

const tone = { taken: "ok", missed: "miss", pending: "wait" };
const label = { taken: "Taken", missed: "Missed", pending: "Upcoming" };

export default function Meds() {
  const { meds, dispatch, notes, markTaken } = useWellness();
  const progress = todayProgress(meds);

  return (
    <div className="page">
      <header className="spread">
        <div>
          <p className="eyebrow">Medication reminders</p>
          <h1>Today’s doses</h1>
          <p className="lead">These are reminders for medicine already in your plan. MindBloom does not change a prescription.</p>
        </div>
        <ProgressRing value={progress.percent} sub="complete" />
      </header>
      <p className="muted">
        {progress.taken} of {progress.total} marked taken
        {progress.missed ? ` · ${progress.missed} missed` : ""}
        {notes.meds ? " · Reminders are on" : " · Reminders are muted"}
      </p>
      <div className="stack">
        {meds.map((med) => (
          <article key={med.id} className={med.status === "missed" ? "card med missed" : "card med"}>
            <div className="spread">
              <div>
                <h2>{med.name}</h2>
                <p className="muted">
                  {med.dose} · {med.time}
                </p>
              </div>
              <Badge tone={tone[med.status]}>{label[med.status]}</Badge>
            </div>
            {med.status === "missed" ? <p>This dose is still open. You can mark it if you took it.</p> : null}
            <button type="button" className="btn btn-primary" disabled={med.status === "taken"} onClick={() => markTaken(med.id).catch((error) => dispatch({ type: "toast", message: error.message }))}>
              {med.status === "taken" ? "Taken" : "Mark as taken"}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
