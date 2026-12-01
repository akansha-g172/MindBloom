import { Badge, MonthGrid, ProgressRing } from "../../components/Bits.jsx";
import { adherenceRate, doseHistory, november, todayProgress } from "../../data.js";
import { useWellness } from "../../store.jsx";

const tone = { taken: "ok", missed: "miss", pending: "wait" };
const label = { taken: "Taken", missed: "Missed", pending: "Upcoming" };

export default function ParentMeds() {
  const { meds, adherence } = useWellness();
  const progress = todayProgress(meds);
  const history = adherence?.total ? adherence : adherenceRate();
  const cells = adherence?.month?.length ? adherence.month : november.map((level, index) => ({ day: index + 1, level }));
  const recent = adherence?.history?.length ? adherence.history : doseHistory;

  return (
    <div className="page">
      <header className="spread">
        <div>
          <p className="eyebrow">Medication monitoring</p>
          <h1>Doses, without the rush</h1>
          <p className="lead">A record of what was marked taken. It does not judge a missed day.</p>
        </div>
        <ProgressRing value={history.percent} sub="30 days" />
      </header>
      <section className="card">
        <div className="spread">
          <h2>Today’s log</h2>
          <p className="stat-value small">{progress.percent}%</p>
        </div>
        <ul className="plain">
          {meds.map((med) => (
            <li key={med.id} className="spread">
              <span>
                <strong>{med.name}</strong>
                <small className="muted"> · {med.time}</small>
              </span>
              <Badge tone={tone[med.status]}>{label[med.status]}</Badge>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <MonthGrid cells={cells} caption={adherence?.caption || "November adherence"} />
        <ul className="mix-legend">
          <li><i className="swatch-full" /> Every dose</li>
          <li><i className="swatch-partial" /> Partial</li>
          <li><i className="swatch-missed" /> Missed day</li>
        </ul>
      </section>
      <section className="card">
        <h2>Recent days</h2>
        <ul className="plain">
          {recent.map((day) => (
            <li key={day.label} className="history-row">
              <div className="spread">
                <strong>{day.label}</strong>
                <span>
                  {day.taken}/{day.total}
                </span>
              </div>
              <div className="bar" aria-hidden="true">
                <span style={{ width: `${(day.taken / day.total) * 100}%` }} />
              </div>
              <p className="muted">{day.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
