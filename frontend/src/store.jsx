import { createContext, useContext, useEffect, useReducer } from "react";
import { clock, initialState } from "./data.js";

const KEY = "mindbloom-ui-v1";
const WellnessContext = createContext(null);

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? { ...initialState(), ...JSON.parse(raw), toast: "" } : initialState();
  } catch {
    return initialState();
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "login":
      return { ...state, role: action.role };
    case "logout":
      return { ...state, role: null };
    case "a11y":
      return { ...state, [action.key]: action.value };
    case "toast":
      return { ...state, toast: action.message };
    case "taken":
      return {
        ...state,
        meds: state.meds.map((med) => (med.id === action.id ? { ...med, status: "taken" } : med)),
        alerts: state.alerts.map((alert) =>
          alert.id === "missed" && action.id === "midday" ? { ...alert, acknowledged: true } : alert
        ),
        toast: "Marked as taken.",
      };
    case "save-mood":
      return {
        ...state,
        detected: action.mood,
        week: state.week.map((day) =>
          day.today ? { ...day, mood: action.mood, intensity: action.intensity, reflection: action.reflection } : day
        ),
        toast: "Today's feeling is saved.",
      };
    case "chat-user":
      return {
        ...state,
        messages: [...state.messages, { id: crypto.randomUUID(), role: "user", text: action.text, time: clock() }],
      };
    case "chat-reply":
      return {
        ...state,
        detected: action.mood,
        messages: [
          ...state.messages,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            text: action.text,
            mood: action.mood,
            support: action.support,
            time: clock(),
          },
        ],
      };
    case "profile":
      return { ...state, profile: { ...state.profile, ...action.patch }, toast: "Profile saved." };
    case "privacy":
      return {
        ...state,
        privacy: { ...state.privacy, [action.key]: action.value },
        toast: "Privacy updated.",
      };
    case "notes":
      return {
        ...state,
        notes: { ...state.notes, [action.key]: action.value },
        toast: "Notification preference saved.",
      };
    case "ack":
      return {
        ...state,
        alerts: state.alerts.map((alert) => (alert.id === action.id ? { ...alert, acknowledged: true } : alert)),
        toast: "Alert settled.",
      };
    default:
      return state;
  }
}

export function WellnessProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, load);

  useEffect(() => {
    const { toast, ...rest } = state;
    sessionStorage.setItem(KEY, JSON.stringify(rest));
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.font = state.dyslexia ? "dyslexia" : "soft";
    document.documentElement.dataset.contrast = state.contrast ? "high" : "soft";
  }, [state.dyslexia, state.contrast]);

  useEffect(() => {
    if (!state.toast) return undefined;
    const id = window.setTimeout(() => dispatch({ type: "toast", message: "" }), 2600);
    return () => window.clearTimeout(id);
  }, [state.toast]);

  return <WellnessContext.Provider value={{ ...state, dispatch }}>{children}</WellnessContext.Provider>;
}

export function useWellness() {
  const value = useContext(WellnessContext);
  if (!value) throw new Error("useWellness must be used inside WellnessProvider");
  return value;
}
