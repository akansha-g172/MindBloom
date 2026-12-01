import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bloom } from "../components/Icons.jsx";
import { useWellness } from "../store.jsx";

export default function Login() {
  const { dispatch } = useWellness();
  const navigate = useNavigate();
  const [role, setRole] = useState("patient");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function enter(nextRole) {
    dispatch({ type: "login", role: nextRole });
    navigate(nextRole === "parent" ? "/parent" : "/home");
  }

  function onSubmit(event) {
    event.preventDefault();
    if (!email.includes("@") || password.length < 4) {
      setError("Use an email and a password of at least 4 characters, or choose a preview door below.");
      return;
    }
    enter(role);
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
          <p className="muted">This preview keeps everything on this device. Nothing is sent to a server yet.</p>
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
              <button type="button" className={role === "patient" ? "role-card on" : "role-card"} aria-pressed={role === "patient"} onClick={() => setRole("patient")}>
                <strong>Sarah’s space</strong>
                <span>Mood, chat, and reminders</span>
              </button>
              <button type="button" className={role === "parent" ? "role-card on" : "role-card"} aria-pressed={role === "parent"} onClick={() => setRole("parent")}>
                <strong>Jordan’s family view</strong>
                <span>Trends, alerts, and reports</span>
              </button>
            </fieldset>
            {error ? <p role="alert">{error}</p> : null}
            <button className="btn btn-primary btn-block" type="submit">
              Continue
            </button>
          </form>
          <div className="stack">
            <button type="button" className="btn btn-soft btn-block" onClick={() => enter("patient")}>
              Continue as Sarah
            </button>
            <button type="button" className="btn btn-ghost btn-block" onClick={() => enter("parent")}>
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
