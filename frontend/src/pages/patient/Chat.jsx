import { useEffect, useRef, useState } from "react";
import { craftReply, moodById } from "../../data.js";
import { useWellness } from "../../store.jsx";

const prompts = ["I feel calm", "Today feels hard", "I took my medicine"];

export default function Chat() {
  const { messages, dispatch, profile, detected } = useWellness();
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const endRef = useRef(null);
  const mood = moodById(detected);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, typing]);

  function send(text) {
    const content = text.trim();
    if (!content || typing) return;
    setDraft("");
    dispatch({ type: "chat-user", text: content });
    setTyping(true);
    const reply = craftReply(content, profile);
    window.setTimeout(() => {
      dispatch({ type: "chat-reply", ...reply });
      setTyping(false);
    }, 900);
  }

  function listen() {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) {
      dispatch({ type: "toast", message: "This browser cannot hear voice notes yet. You can still type." });
      return;
    }
    const recognition = new Recognition();
    recognition.lang = "en-US";
    setListening(true);
    recognition.onresult = (event) => {
      setDraft(event.results[0][0].transcript);
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  }

  return (
    <div className="page chat">
      <header className="spread chat-head">
        <div>
          <p className="eyebrow">Daily check-in</p>
          <h1>Hi {profile.name}</h1>
          <p className="muted">Bloom listens. This is support, not medical care.</p>
        </div>
        <p className="mood-chip" aria-live="polite">
          <span aria-hidden="true">{mood.emoji}</span>
          Noticing {mood.label.toLowerCase()}
        </p>
      </header>
      <div className="thread" aria-live="polite">
        {messages.map((message) => (
          <div key={message.id} className={`bubble ${message.role === "user" ? "user" : "assistant"}`}>
            <p>{message.text}</p>
            <p className="meta">
              {message.role === "assistant" ? "Bloom" : profile.name}
              {message.mood ? ` · ${moodById(message.mood).label}` : ""} · {message.time}
            </p>
            {message.support ? (
              <aside className="support">
                <p>
                  Call {profile.contactName}, {profile.contactRole}
                </p>
                <a href={`tel:${profile.contactPhone}`}>{profile.contactPhone}</a>
                <p>If someone is in immediate danger, contact local emergency services.</p>
              </aside>
            ) : null}
          </div>
        ))}
        {typing ? (
          <div className="bubble assistant" aria-label="Bloom is writing">
            <span className="dots">
              <i />
              <i />
              <i />
            </span>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>
      <div className="suggest" aria-label="Check-in ideas">
        {prompts.map((prompt) => (
          <button key={prompt} type="button" className="chip" onClick={() => send(prompt)}>
            {prompt}
          </button>
        ))}
      </div>
      <form
        className="composer"
        onSubmit={(event) => {
          event.preventDefault();
          send(draft);
        }}
      >
        <label className="sr" htmlFor="message">
          Message
        </label>
        <input
          id="message"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={listening ? "Listening…" : "Tell Bloom how today feels"}
        />
        <button type="button" className={listening ? "btn btn-soft voice on" : "btn btn-soft voice"} aria-pressed={listening} onClick={listen}>
          {listening ? "Hearing" : "Voice"}
        </button>
        <button className="btn btn-primary" type="submit" disabled={!draft.trim() || typing}>
          Send
        </button>
      </form>
    </div>
  );
}
