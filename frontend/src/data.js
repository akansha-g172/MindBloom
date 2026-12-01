export const MOODS = [
  { id: "happy", label: "Happy", emoji: "😊", color: "#E4B34E", score: 96 },
  { id: "calm", label: "Calm", emoji: "😌", color: "#6AADA6", score: 84 },
  { id: "neutral", label: "Neutral", emoji: "😐", color: "#9AABBE", score: 70 },
  { id: "stressed", label: "Stressed", emoji: "😟", color: "#E09A62", score: 48 },
  { id: "sad", label: "Sad", emoji: "😢", color: "#89A4D6", score: 42 },
  { id: "angry", label: "Angry", emoji: "😠", color: "#E09898", score: 36 },
];

export const INTENSITY = ["A little", "Some", "Medium", "A lot", "Very much"];

export const LAST_WEEK_SCORE = 61;

export const november = [
  "full", "full", "full", "full", "full", "full", "full",
  "full", "missed", "full", "full", "full", "partial", "full",
  "full", "full", "full", "full", "full", "full", "full",
  "full", "full", "missed", "full", "full", "full", "partial",
  "full", "full",
];

export const doseHistory = [
  { label: "Nov 25", taken: 2, total: 3, note: "Evening dose still open" },
  { label: "Nov 26", taken: 3, total: 3, note: "All doses marked" },
  { label: "Nov 27", taken: 3, total: 3, note: "All doses marked" },
  { label: "Nov 28", taken: 2, total: 3, note: "Morning dose missed" },
  { label: "Nov 29", taken: 3, total: 3, note: "All doses marked" },
  { label: "Nov 30", taken: 3, total: 3, note: "All doses marked" },
];

export const monthTrend = [
  { label: "Week 1", value: 58 },
  { label: "Week 2", value: 63 },
  { label: "Week 3", value: 61 },
  { label: "Week 4", value: 76 },
];

export function moodById(id) {
  return MOODS.find((mood) => mood.id === id) || MOODS[1];
}

export function clock() {
  return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

export function todayLabel() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

export function greeting(name) {
  const hour = new Date().getHours();
  const part = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return `${part}, ${name}`;
}

export function todayProgress(meds) {
  const taken = meds.filter((med) => med.status === "taken").length;
  const missed = meds.filter((med) => med.status === "missed").length;
  const total = meds.length || 1;
  return {
    taken,
    missed,
    total: meds.length,
    percent: Math.round((taken / total) * 100),
  };
}

export function moodScore(days) {
  if (!days.length) return 0;
  const total = days.reduce((sum, day) => sum + moodById(day.mood).score, 0);
  return Math.round(total / days.length);
}

export function adherenceRate(days = november) {
  const full = days.filter((day) => day === "full").length;
  return {
    full,
    total: days.length,
    percent: Math.round((full / days.length) * 100),
  };
}

export function consistency(days) {
  if (!days.length) return 0;
  const mean = days.reduce((sum, day) => sum + day.intensity, 0) / days.length;
  const variance = days.reduce((sum, day) => sum + (day.intensity - mean) ** 2, 0) / days.length;
  const deviation = Math.sqrt(variance);
  return Math.max(42, Math.min(98, Math.round(100 - deviation * 22)));
}

export function topMood(days) {
  const counts = {};
  days.forEach((day) => {
    counts[day.mood] = (counts[day.mood] || 0) + 1;
  });
  const id = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || "calm";
  return moodById(id);
}

export function insights(days) {
  const score = moodScore(days);
  const delta = score - LAST_WEEK_SCORE;
  const lines = [
    delta >= 0
      ? `Mood score is ${delta} points higher than last week.`
      : `Mood score is ${Math.abs(delta)} points lower than last week.`,
  ];
  const stressed = days.filter((day) => day.mood === "stressed");
  if (stressed.length) {
    lines.push(`Increased stress showed up on ${stressed.map((day) => day.label).join(" and ")}.`);
  }
  const sad = days.filter((day) => day.mood === "sad");
  if (sad.length) {
    lines.push(`A sad day showed up on ${sad.map((day) => day.label).join(" and ")}.`);
  }
  lines.push(`${topMood(days).label} showed up most often.`);
  return lines;
}

export function wellnessScore(days, adherencePercent = adherenceRate().percent) {
  const mood = moodScore(days);
  return Math.round(mood * 0.7 + adherencePercent * 0.3);
}

export function craftReply(text, profile) {
  const value = text.toLowerCase();
  if (/suicid|kill myself|hurt myself|self-harm|end my life|want to die/.test(value)) {
    return {
      mood: "sad",
      support: true,
      text: `${profile.name}, thank you for telling me. Please contact ${profile.contactName} now at ${profile.contactPhone}, or local emergency services. You deserve a real person with you. I am a companion, not emergency care.`,
    };
  }
  const rules = [
    ["angry", /angry|mad|furious|annoyed|hate/, "Anger is allowed here. You can be mad and still be safe. I am listening."],
    ["sad", /sad|down|cry|lonely|depressed|blue/, "That sounds heavy. You do not have to fix it right now. I am glad you said it."],
    ["stressed", /stress|anxious|worried|overwhelm|nervous|loud/, "That is a lot to hold. One slow breath is enough for this moment."],
    ["happy", /happy|great|good|yay|love|fun|excited/, "I can feel a little light in that. What helped, even a tiny bit?"],
    ["calm", /calm|okay|ok|quiet|fine|peaceful|soft/, "Calm is a lovely place to land. We can stay with that."],
  ];
  const match = rules.find(([, pattern]) => pattern.test(value));
  if (match) {
    return { mood: match[0], text: match[2] };
  }
  return {
    mood: "neutral",
    text: `I hear you, ${profile.name}. You can tell me a little more, or we can just sit here.`,
  };
}

export function initialState() {
  return {
    role: null,
    dyslexia: false,
    contrast: false,
    toast: "",
    detected: "calm",
    streak: 12,
    profile: {
      name: "Sarah",
      fullName: "Sarah Chen",
      email: "sarah@mindbloom.app",
      contactName: "Jordan Chen",
      contactRole: "Parent",
      contactPhone: "555-014-2290",
    },
    privacy: {
      shareMood: true,
      shareReflections: false,
    },
    notes: {
      meds: true,
      checkin: true,
      sounds: false,
    },
    meds: [
      { id: "morning", name: "Morning vitamin", dose: "1 chewable", time: "8:00 AM", status: "taken" },
      { id: "midday", name: "Midday medicine", dose: "1 tablet", time: "1:00 PM", status: "missed" },
      { id: "evening", name: "Evening medicine", dose: "1 tablet", time: "8:00 PM", status: "pending" },
    ],
    week: [
      { id: "wed", label: "Wed", mood: "stressed", intensity: 4, reflection: "The classroom felt loud." },
      { id: "thu", label: "Thu", mood: "sad", intensity: 2, reflection: "I wanted a quiet corner." },
      { id: "fri", label: "Fri", mood: "calm", intensity: 3, reflection: "" },
      { id: "sat", label: "Sat", mood: "happy", intensity: 5, reflection: "We painted after lunch." },
      { id: "sun", label: "Sun", mood: "calm", intensity: 3, reflection: "" },
      { id: "mon", label: "Mon", mood: "happy", intensity: 4, reflection: "" },
      { id: "tue", label: "Tue", mood: "calm", intensity: 4, today: true, reflection: "The morning felt soft. I am okay being quiet." },
    ],
    messages: [
      { id: "m1", role: "assistant", text: "Hi Sarah, how are you feeling today?", mood: "calm", time: "8:10 AM" },
      { id: "m2", role: "user", text: "A little quiet, but okay.", time: "8:12 AM" },
      { id: "m3", role: "assistant", text: "Quiet can still be a gentle day. I am right here with you.", mood: "calm", time: "8:12 AM" },
    ],
    adherence: null,
    alerts: [
      {
        id: "missed",
        severity: "important",
        title: "Midday medicine is still open",
        body: "The 1:00 PM dose has not been marked taken. A gentle reminder may help.",
        time: "Today, 1:20 PM",
        kind: "medication",
      },
      {
        id: "mood",
        severity: "watch",
        title: "A heavier mood showed up",
        body: "Wednesday felt stressful and Thursday felt sad. The weekend lifted again.",
        time: "This week",
        kind: "mood",
      },
      {
        id: "quiet",
        severity: "note",
        title: "A quiet stretch",
        body: "There was no companion chat on Sunday. A full day can simply be quiet.",
        time: "Sunday",
        kind: "inactivity",
      },
    ],
  };
}
