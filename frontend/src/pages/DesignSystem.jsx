import { Link } from "react-router-dom";
import { Badge, ProgressRing } from "../components/Bits.jsx";
import { Bloom } from "../components/Icons.jsx";
import { MOODS } from "../data.js";
import { useWellness } from "../store.jsx";

const palette = [
  ["Soft white", "#f3f6fb"],
  ["Cloud", "#ffffff"],
  ["Light blue", "#d5e6f6"],
  ["Lavender", "#cdbbea"],
  ["Deep lavender", "#5c4a96"],
  ["Muted teal", "#6aada6"],
  ["Deep teal", "#2f7f78"],
  ["Peach", "#f0d5c6"],
  ["Ink", "#243044"],
];

const patientFlow = ["Sign in", "Home greeting", "Log a mood", "Talk with Bloom", "Mark a dose", "Review privacy"];
const parentFlow = ["Sign in as caregiver", "Overview", "Read alerts", "Mood analytics", "Medication history", "Weekly report"];

export default function DesignSystem() {
  const { dyslexia, contrast, dispatch } = useWellness();
  return (
    <div className="app-bg">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <main className="page design">
        <p className="eyebrow">Design system</p>
        <div className="spread">
          <h1>MindBloom visual language</h1>
          <Bloom />
        </div>
        <p className="lead">Safe, calm, and warm. Closer to a quiet garden than a clinic.</p>
        <p>
          <Link to="/">Back to sign in</Link>
        </p>
        <section className="card">
          <h2>Color</h2>
          <div className="swatches">
            {palette.map(([name, hex]) => (
              <div key={hex} className="swatch">
                <span style={{ background: hex }} />
                <strong>{name}</strong>
                <small>{hex}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="card stack">
          <h2>Type and comfort</h2>
          <p className="display-sample">Fraunces for headings. Nunito for reading.</p>
          <p>Lexend is the dyslexia-friendly option. Targets stay at least 48 pixels tall.</p>
          <div className="row">
            <button type="button" className="btn btn-soft" aria-pressed={dyslexia} onClick={() => dispatch({ type: "a11y", key: "dyslexia", value: !dyslexia })}>
              Readable font
            </button>
            <button type="button" className="btn btn-soft" aria-pressed={contrast} onClick={() => dispatch({ type: "a11y", key: "contrast", value: !contrast })}>
              High contrast
            </button>
          </div>
        </section>
        <section className="card stack">
          <h2>Components</h2>
          <div className="row wrap">
            <button type="button" className="btn btn-primary">Primary</button>
            <button type="button" className="btn btn-soft">Soft</button>
            <button type="button" className="btn btn-ghost">Ghost</button>
            <Badge tone="ok">Taken</Badge>
            <Badge tone="miss">Missed</Badge>
            <Badge tone="important">Important</Badge>
            <Badge tone="watch">Watch</Badge>
            <Badge tone="note">Note</Badge>
          </div>
          <div className="row wrap">
            <ProgressRing value={72} sub="wellness" />
            {MOODS.map((mood) => (
              <span key={mood.id} className="mood-btn static">
                <span className="emoji" style={{ background: mood.color }}>{mood.emoji}</span>
                {mood.label}
              </span>
            ))}
          </div>
        </section>
        <section className="grid-2">
          <article className="card">
            <h2>Patient flow</h2>
            <ol className="flow">
              {patientFlow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
          <article className="card">
            <h2>Parent flow</h2>
            <ol className="flow">
              {parentFlow.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
        </section>
      </main>
    </div>
  );
}
