import { createContext, useContext, useEffect, useReducer } from "react";
import { REFRESH_KEY, TOKEN_KEY, request } from "./api.js";
import { clock, initialState } from "./data.js";

const KEY = "mindbloom-ui-v1";
const WellnessContext = createContext(null);

function load() {
  try {
    const raw = sessionStorage.getItem(KEY);
    const saved = raw ? JSON.parse(raw) : {};
    return {
      ...initialState(),
      ...saved,
      toast: "",
      role: sessionStorage.getItem(TOKEN_KEY) ? saved.role || null : null,
    };
  } catch {
    return initialState();
  }
}

function reducer(state, action) {
  switch (action.type) {
    case "hydrate": {
      const next = action.state;
      return {
        ...state,
        role: next.role ?? state.role,
        streak: next.streak,
        detected: next.detected,
        profile: next.profile,
        privacy: next.privacy,
        notes: next.notes,
        dyslexia: next.comfort?.dyslexia ?? state.dyslexia,
        contrast: next.comfort?.contrast ?? state.contrast,
        meds: next.meds,
        week: next.week,
        messages: next.messages ?? [],
        alerts: next.alerts ?? [],
        adherence: next.adherence ?? null,
        toast: action.toast ?? state.toast,
      };
    }
    case "logout":
      return { ...initialState(), role: null, dyslexia: state.dyslexia, contrast: state.contrast };
    case "a11y":
      return { ...state, [action.key]: action.value };
    case "toast":
      return { ...state, toast: action.message };
    case "chat-user":
      return {
        ...state,
        messages: [...state.messages, { id: crypto.randomUUID(), role: "user", text: action.text, time: action.time || clock() }],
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

  useEffect(() => {
    if (!sessionStorage.getItem(TOKEN_KEY)) return undefined;
    let active = true;
    request("/api/users/me")
      .then((data) => {
        if (active) dispatch({ type: "hydrate", state: data });
      })
      .catch(() => {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(REFRESH_KEY);
        if (active) dispatch({ type: "logout" });
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(email, password) {
    const data = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    sessionStorage.setItem(TOKEN_KEY, data.access_token);
    sessionStorage.setItem(REFRESH_KEY, data.refresh_token);
    dispatch({ type: "hydrate", state: data.state });
    return data.state.role;
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_KEY);
    dispatch({ type: "logout" });
  }

  async function saveMood(mood, intensity, reflection) {
    const data = await request("/api/mood", {
      method: "POST",
      body: JSON.stringify({ mood, intensity, reflection }),
    });
    dispatch({ type: "hydrate", state: data, toast: "Today's feeling is saved." });
  }

  async function markTaken(id) {
    const data = await request(`/api/medications/${id}/taken`, { method: "POST" });
    dispatch({ type: "hydrate", state: data, toast: "Marked as taken." });
  }

  async function sendChat(text) {
    dispatch({ type: "chat-user", text, time: clock() });
    try {
      const data = await request("/api/chat/messages", {
        method: "POST",
        body: JSON.stringify({ text }),
      });
      dispatch({ type: "hydrate", state: data });
    } catch (error) {
      dispatch({ type: "toast", message: error.message });
      throw error;
    }
  }

  async function saveProfile(profile) {
    const data = await request("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ profile }),
    });
    dispatch({ type: "hydrate", state: data, toast: "Profile saved." });
  }

  async function setPrivacy(key, value) {
    const data = await request("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ privacy: { [key]: value } }),
    });
    dispatch({ type: "hydrate", state: data, toast: "Privacy updated." });
  }

  async function setNotes(key, value) {
    const data = await request("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ notes: { [key]: value } }),
    });
    dispatch({ type: "hydrate", state: data, toast: "Notification preference saved." });
  }

  async function setComfort(key, value) {
    dispatch({ type: "a11y", key, value });
    if (!sessionStorage.getItem(TOKEN_KEY)) return;
    const field = key === "dyslexia" ? "dyslexia" : "contrast";
    const data = await request("/api/users/me", {
      method: "PATCH",
      body: JSON.stringify({ comfort: { [field]: value } }),
    });
    dispatch({ type: "hydrate", state: data });
  }

  async function settleAlert(id) {
    const data = await request(`/api/caregiver/alerts/${id}/ack`, { method: "POST" });
    dispatch({ type: "hydrate", state: data, toast: "Alert settled." });
  }

  return (
    <WellnessContext.Provider
      value={{ ...state, dispatch, login, logout, saveMood, markTaken, sendChat, saveProfile, setPrivacy, setNotes, setComfort, settleAlert }}
    >
      {children}
    </WellnessContext.Provider>
  );
}

export function useWellness() {
  const value = useContext(WellnessContext);
  if (!value) throw new Error("useWellness must be used inside WellnessProvider");
  return value;
}
