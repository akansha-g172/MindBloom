import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./Icons.jsx";
import { useWellness } from "../store.jsx";

const patientNav = [
  { to: "/home", label: "Home", icon: "home", end: true },
  { to: "/chat", label: "Chat", icon: "chat" },
  { to: "/mood", label: "Mood", icon: "mood" },
  { to: "/medications", label: "Medication", icon: "meds" },
  { to: "/profile", label: "Profile", icon: "person" },
];

const parentNav = [
  { to: "/parent", label: "Dashboard", icon: "home", end: true },
  { to: "/parent/mood", label: "Mood Analytics", icon: "chart" },
  { to: "/parent/medications", label: "Medications", icon: "meds" },
  { to: "/parent/alerts", label: "Alerts", icon: "bell" },
  { to: "/parent/reports", label: "Reports", icon: "file" },
];

const titles = {
  "/home": "Home",
  "/chat": "Companion",
  "/mood": "Mood",
  "/medications": "Medication",
  "/profile": "Profile",
  "/parent": "Dashboard",
  "/parent/mood": "Mood analytics",
  "/parent/medications": "Medications",
  "/parent/alerts": "Alerts",
  "/parent/reports": "Reports",
};

export default function Shell() {
  const { role, dispatch, toast, dyslexia, contrast, alerts, profile, privacy } = useWellness();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const items = role === "parent" ? parentNav : patientNav;
  const openAlerts = alerts.filter((alert) => !alert.acknowledged && (privacy.shareMood || alert.kind !== "mood")).length;
  const section = titles[pathname] || "MindBloom";

  function signOut() {
    dispatch({ type: "logout" });
    navigate("/");
  }

  return (
    <div className="app-bg">
      <div className="blob blob-a" />
      <div className="blob blob-b" />
      <div className="blob blob-c" />
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="shell">
        <aside className="sidebar">
          <div className="brand">
            <span className="brand-mark">Bloom</span>
            <div>
              <strong className="brand-name">MindBloom</strong>
              <p className="muted">{role === "parent" ? `Caring for ${profile.name}` : "Your quiet corner"}</p>
            </div>
          </div>
          <nav className="nav" aria-label={role === "parent" ? "Parent" : "Patient"}>
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
                <Icon name={item.icon} />
                <span>{item.label}</span>
                {item.to === "/parent/alerts" && openAlerts > 0 ? <span className="nav-count">{openAlerts}</span> : null}
              </NavLink>
            ))}
          </nav>
          <button type="button" className="btn btn-ghost" onClick={signOut}>
            Sign out
          </button>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <p className="top-title">{section}</p>
            <div className="row">
              <button
                type="button"
                className={dyslexia ? "icon-btn active" : "icon-btn"}
                aria-pressed={dyslexia}
                onClick={() => dispatch({ type: "a11y", key: "dyslexia", value: !dyslexia })}
              >
                Readable font
              </button>
              <button
                type="button"
                className={contrast ? "icon-btn active" : "icon-btn"}
                aria-pressed={contrast}
                onClick={() => dispatch({ type: "a11y", key: "contrast", value: !contrast })}
              >
                Contrast
              </button>
            </div>
          </header>
          <main id="main" className="content">
            <Outlet />
          </main>
        </div>
      </div>
      <nav className="tabbar" aria-label={role === "parent" ? "Parent" : "Patient"}>
        {items.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? "tab active" : "tab")}>
            <Icon name={item.icon} />
            <span>{item.label === "Mood Analytics" ? "Mood" : item.label === "Medications" || item.label === "Medication" ? "Meds" : item.label === "Dashboard" ? "Home" : item.label}</span>
            {item.to === "/parent/alerts" && openAlerts > 0 ? <i className="dot-count" /> : null}
          </NavLink>
        ))}
      </nav>
      {toast ? (
        <div className="toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
