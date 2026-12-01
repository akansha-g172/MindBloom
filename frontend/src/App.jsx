import { Navigate, Route, Routes } from "react-router-dom";
import Shell from "./components/Shell.jsx";
import { useWellness } from "./store.jsx";
import Login from "./pages/Login.jsx";
import DesignSystem from "./pages/DesignSystem.jsx";
import Home from "./pages/patient/Home.jsx";
import Chat from "./pages/patient/Chat.jsx";
import Mood from "./pages/patient/Mood.jsx";
import Meds from "./pages/patient/Meds.jsx";
import Profile from "./pages/patient/Profile.jsx";
import Overview from "./pages/parent/Overview.jsx";
import Analytics from "./pages/parent/Analytics.jsx";
import ParentMeds from "./pages/parent/Meds.jsx";
import Alerts from "./pages/parent/Alerts.jsx";
import Report from "./pages/parent/Report.jsx";

function Guard({ role }) {
  const { role: current } = useWellness();
  if (!current) return <Navigate to="/" replace />;
  if (current !== role) return <Navigate to={current === "parent" ? "/parent" : "/home"} replace />;
  return <Shell />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/design" element={<DesignSystem />} />
      <Route element={<Guard role="patient" />}>
        <Route path="/home" element={<Home />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/mood" element={<Mood />} />
        <Route path="/medications" element={<Meds />} />
        <Route path="/profile" element={<Profile />} />
      </Route>
      <Route element={<Guard role="parent" />}>
        <Route path="/parent" element={<Overview />} />
        <Route path="/parent/mood" element={<Analytics />} />
        <Route path="/parent/medications" element={<ParentMeds />} />
        <Route path="/parent/alerts" element={<Alerts />} />
        <Route path="/parent/reports" element={<Report />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
