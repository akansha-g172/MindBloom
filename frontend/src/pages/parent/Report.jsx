import { Bloom } from "../../components/Icons.jsx";
import { ProgressRing } from "../../components/Bits.jsx";
import { adherenceRate, consistency, insights, moodScore, todayLabel, wellnessScore } from "../../data.js";
import { useWellness } from "../../store.jsx";

export default function Report() {
  const { profile, week, privacy, adherence } = useWellness();
  const history = adherence?.total ? adherence : adherenceRate();
  const score = wellnessScore(week, history.percent);
  const mood = moodScore(week);
  const steady = consistency(week);
  const lines = privacy.shareMood ? insights(week) : ["Mood details are private this week."];
  const summary = `${profile.name}’s wellness snapshot is ${score}. ${lines.join(" ")} These notes are observations, not a diagnosis.`;

  function download() {
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>MindBloom weekly report</title>
      <style>body{font-family:Georgia,serif;background:#f7f4ef;color:#243044;padding:40px}article{background:white;border-radius:28px;padding:32px;max-width:720px;margin:auto}h1{font-weight:500}</style>
      </head><body><article><p>MindBloom · ${todayLabel()}</p><h1>${profile.fullName}</h1><p>Wellness ${score} · Mood ${mood} · Consistency ${steady} · Reminders ${history.percent}%</p><p>${summary}</p></article></body></html>`;
    const file = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mindbloom-weekly-report.html";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="page">
      <header className="spread no-print">
        <div>
          <p className="eyebrow">Child progress report</p>
          <h1>A week in one card</h1>
        </div>
        <div className="row">
          <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
            Print
          </button>
          <button type="button" className="btn btn-primary" onClick={download}>
            Download
          </button>
        </div>
      </header>
      <article className="report-sheet">
        <div className="spread">
          <div>
            <p className="eyebrow">MindBloom · week ending {todayLabel()}</p>
            <h2>{profile.fullName}</h2>
            <p className="muted">Prepared for {profile.contactName}</p>
          </div>
          <Bloom size={72} />
        </div>
        <div className="score-row">
          <ProgressRing value={score} sub="wellness" tone="lavender" />
          <ProgressRing value={mood} sub="mood" />
          <ProgressRing value={steady} sub="steady" tone="gold" />
          <ProgressRing value={history.percent} sub="doses" />
        </div>
        <h3>This week in words</h3>
        <p>{summary}</p>
        <ul className="plain">
          <li>Wellness score blends check-ins with reminder history.</li>
          <li>Mood consistency looks at how steady the week felt.</li>
          <li>Medication score counts days when every dose was marked.</li>
        </ul>
      </article>
    </div>
  );
}
