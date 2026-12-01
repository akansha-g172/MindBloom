import { Link } from "react-router-dom";
import { Badge } from "../../components/Bits.jsx";
import { useWellness } from "../../store.jsx";

const tone = { important: "important", watch: "watch", note: "note" };

export default function Alerts() {
  const { alerts, dispatch, privacy, settleAlert } = useWellness();
  const visible = alerts.filter((alert) => privacy.shareMood || alert.kind !== "mood");
  const open = visible.filter((alert) => !alert.acknowledged);
  const settled = visible.filter((alert) => alert.acknowledged);

  return (
    <div className="page">
      <header>
        <p className="eyebrow">Alerts center</p>
        <h1>Things that may need a gentle look</h1>
        <p className="lead">Important, watch, and note. None of these are a diagnosis.</p>
      </header>
      <ol className="timeline">
        {open.map((alert) => (
          <li key={alert.id} className="card time-item">
            <div className="spread">
              <Badge tone={tone[alert.severity]}>{alert.severity}</Badge>
              <time>{alert.time}</time>
            </div>
            <h2>{alert.title}</h2>
            <p>{alert.body}</p>
            <div className="row">
              <button type="button" className="btn btn-primary" onClick={() => settleAlert(alert.id).catch((error) => dispatch({ type: "toast", message: error.message }))}>
                Mark settled
              </button>
              {alert.kind === "medication" ? (
                <Link className="btn btn-ghost" to="/parent/medications">
                  See doses
                </Link>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
      {open.length === 0 ? (
        <section className="card">
          <h2>All clear</h2>
          <p className="muted">Nothing needs you right now.</p>
        </section>
      ) : null}
      {settled.length ? (
        <section>
          <h2>Settled</h2>
          <ul className="plain">
            {settled.map((alert) => (
              <li key={alert.id} className="spread">
                <span>{alert.title}</span>
                <Badge tone="ok">settled</Badge>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
