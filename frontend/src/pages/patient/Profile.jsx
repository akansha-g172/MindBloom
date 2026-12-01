import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Toggle } from "../../components/Bits.jsx";
import { Bloom } from "../../components/Icons.jsx";
import { useWellness } from "../../store.jsx";

export default function Profile() {
  const wellness = useWellness();
  const { profile, privacy, notes, dyslexia, contrast, dispatch, saveProfile, setPrivacy, setNotes, setComfort, logout } = wellness;
  const [form, setForm] = useState(profile);
  const navigate = useNavigate();

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <div className="page">
      <header className="card profile-hero">
        <div className="avatar lg" aria-hidden="true">
          <Bloom size={54} />
        </div>
        <div>
          <p className="eyebrow">Profile</p>
          <h1>{profile.fullName}</h1>
          <p className="muted">{profile.email}</p>
        </div>
      </header>
      <form
        className="card stack"
        onSubmit={(event) => {
          event.preventDefault();
          saveProfile(form).catch((error) => dispatch({ type: "toast", message: error.message }));
        }}
      >
        <h2>About you</h2>
        <label className="field">
          Preferred name
          <input value={form.name} onChange={(event) => update("name", event.target.value)} />
        </label>
        <label className="field">
          Full name
          <input value={form.fullName} onChange={(event) => update("fullName", event.target.value)} />
        </label>
        <h2>Emergency contact</h2>
        <label className="field">
          Name
          <input value={form.contactName} onChange={(event) => update("contactName", event.target.value)} />
        </label>
        <label className="field">
          Relationship
          <input value={form.contactRole} onChange={(event) => update("contactRole", event.target.value)} />
        </label>
        <label className="field">
          Phone
          <input type="tel" value={form.contactPhone} onChange={(event) => update("contactPhone", event.target.value)} />
        </label>
        <button className="btn btn-primary" type="submit">
          Save profile
        </button>
      </form>
      <section className="card stack">
        <h2>Notification preferences</h2>
        <Toggle id="note-meds" label="Medication reminders" hint="A soft nudge at dose time." checked={notes.meds} onChange={(value) => setNotes("meds", value).catch((error) => dispatch({ type: "toast", message: error.message }))} />
        <Toggle id="note-checkin" label="Daily check-in" hint="Bloom can say hello once a day." checked={notes.checkin} onChange={(value) => setNotes("checkin", value).catch((error) => dispatch({ type: "toast", message: error.message }))} />
        <Toggle id="note-sounds" label="Soft sounds" hint="Saved for later. Nothing plays by itself." checked={notes.sounds} onChange={(value) => setNotes("sounds", value).catch((error) => dispatch({ type: "toast", message: error.message }))} />
      </section>
      <section className="card stack">
        <h2>Privacy</h2>
        <Toggle id="share-mood" label="Share mood with my parent" hint="Jordan can see feelings and trends." checked={privacy.shareMood} onChange={(value) => setPrivacy("shareMood", value).catch((error) => dispatch({ type: "toast", message: error.message }))} />
        <Toggle id="share-words" label="Share written reflections" hint="Off keeps your sentences private." checked={privacy.shareReflections} onChange={(value) => setPrivacy("shareReflections", value).catch((error) => dispatch({ type: "toast", message: error.message }))} />
      </section>
      <section className="card stack">
        <h2>Comfort</h2>
        <Toggle id="font" label="Dyslexia-friendly type" hint="Lexend, with more open letter spacing." checked={dyslexia} onChange={(value) => setComfort("dyslexia", value)} />
        <Toggle id="contrast" label="High contrast" hint="Solid surfaces and darker text." checked={contrast} onChange={(value) => setComfort("contrast", value)} />
      </section>
      <button
        type="button"
        className="btn btn-ghost"
        onClick={() => {
          logout();
          navigate("/");
        }}
      >
        Sign out
      </button>
    </div>
  );
}
