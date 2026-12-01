import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bloom } from "../components/Icons.jsx";
import { useWellness } from "../store.jsx";

const DEMOS = {
  patient: { email: "sarah@mindbloom.app", password: "bloom-demo" },
  parent: { email: "jordan@mindbloom.app", password: "bloom-demo" },
};

export default function Login() {
  const { login } = useWellness();
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState(DEMOS.patient.email);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function enter(nextEmail, nextPassword) {
    setBusy(true);
    setError("");
    try {
      const nextRole = await login(nextEmail, nextPassword);
      navigate(nextRole === "parent" ? "/parent" : "/home");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(event) {
    event.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Use an email and a password of at least 4 characters.");
      return;
    }
    enter(email, password);
  }

  return (
    <div className="app-bg">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <main className="login">
        <section className="login-hero">
          <Bloom size={96} />
          <p className="eyebrow">MindBloom</p>
          <h1>A quiet place to notice how you feel.</h1>
          <p className="lead">
            Made for children, neurodivergent people, and anyone carrying anxiety, low mood, or a loud day. Parents can walk beside them.
          </p>
          <ul className="plain">
            <li>Soft check-ins, not clinic forms</li>
            <li>Reminders for medicine you already take</li>
            <li>A companion who stays kind</li>
          </ul>
        </section>
        <section className="login-panel card">
          <h2>Welcome in</h2>
          <p className="muted">Demo password is bloom-demo. Sarah’s space and Jordan’s family view are saved on the server.</p>
          <form className="stack" onSubmit={onSubmit}>
            <label className="field">
              Email
              <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="username" placeholder="you@email.com" />
            </label>
            <label className="field">
              Password
              <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" placeholder="At least 4 characters" />
            </label>
            <fieldset className="role-pick">
              <legend>I am opening</legend>
              <button type="button" className={role === "patient" ? "role-card on" : "role-card"} aria-pressed={role === "patient"} onClick={() => { setRole("patient"); setEmail(DEMOS.patient.email); }}>
                <strong>Sarah’s space</strong>
                <span>Mood, chat, and reminders</span>
              </button>
              <button type="button" className={role === "parent" ? "role-card on" : "role-card"} aria-pressed={role === "parent"} onClick={() => { setRole("parent"); setEmail(DEMOS.parent.email); }}>
                <strong>Jordan’s family view</strong>
                <span>Trends, alerts, and reports</span>
              </button>
            </fieldset>
            {error ? <p role="alert">{error}</p> : null}
            <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
              Continue
            </button>
          </form>
          <div className="stack">
            <button type="button" className="btn btn-soft btn-block" disabled={busy} onClick={() => enter(DEMOS.patient.email, DEMOS.patient.password)}>
              Continue as Sarah
            </button>
            <button type="button" className="btn btn-ghost btn-block" disabled={busy} onClick={() => enter(DEMOS.parent.email, DEMOS.parent.password)}>
              Continue as Jordan
            </button>
          </div>
          <p className="muted">
            <Link to="/design">View the design system</Link>
          </p>
        </section>
      </main>
    </div>
  );
}
