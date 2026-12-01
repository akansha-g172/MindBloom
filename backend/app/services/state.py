from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import AlertAck, Medication, MedicationLog, Message, MoodEntry, User
from app.services.chat import craft_reply

MOODS = {"happy", "calm", "neutral", "stressed", "sad", "angry"}
WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"]
GRACE_MINUTES = 20

WEEK_PATTERN = [
    ("stressed", 4, "The classroom felt loud."),
    ("sad", 2, "I wanted a quiet corner."),
    ("calm", 3, ""),
    ("happy", 5, "We painted after lunch."),
    ("calm", 3, ""),
    ("happy", 4, ""),
    ("calm", 4, "The morning felt soft. I am okay being quiet."),
]

DEMO_MEDS = [
    ("morning", "Morning vitamin", "1 chewable", "8:00 AM", 8, 0),
    ("midday", "Midday medicine", "1 tablet", "1:00 PM", 13, 0),
    ("evening", "Evening medicine", "1 tablet", "8:00 PM", 20, 0),
]


def public_role(user: User) -> str:
    return "parent" if user.role == "caregiver" else "patient"


def clock_label(value: datetime) -> str:
    local = value.astimezone() if value.tzinfo else value
    return local.strftime("%I:%M %p").lstrip("0")


def scheduled_status(hour: int, minute: int, now: datetime, stored: str | None) -> str:
    if stored == "taken":
        return "taken"
    due = now.replace(hour=hour, minute=minute, second=0, microsecond=0)
    if now >= due + timedelta(minutes=GRACE_MINUTES):
        return "missed"
    return "pending"


def historical_status(day: date, slug: str) -> str:
    if slug == "midday" and day.toordinal() % 9 == 0:
        return "missed"
    if slug == "morning" and day.toordinal() % 11 == 0:
        return "missed"
    return "taken"


def streak_count(days: set[date], today: date) -> int:
    cursor = today if today in days else today - timedelta(days=1)
    count = 0
    while cursor in days:
        count += 1
        cursor -= timedelta(days=1)
    return count


def day_level(statuses: list[str]) -> str:
    if statuses and all(status == "taken" for status in statuses):
        return "full"
    if statuses and all(status == "missed" for status in statuses):
        return "missed"
    if any(status == "taken" for status in statuses):
        return "partial"
    return "missed"


def history_note(taken: int, total: int, open_names: list[str]) -> str:
    if total and taken == total:
        return "All doses marked"
    if open_names:
        return f"{open_names[0]} still open"
    return "Some doses still open"


async def patient_for(session: AsyncSession, actor: User) -> User:
    if actor.role != "caregiver":
        return actor
    if actor.linked_patient_id is None:
        return actor
    linked = await session.get(User, actor.linked_patient_id)
    return linked or actor


async def refresh_medication_logs(session: AsyncSession, patient: User, today: date | None = None, now: datetime | None = None) -> None:
    today = today or date.today()
    now = now or datetime.now().astimezone()
    meds = list(
        await session.scalars(
            select(Medication).where(Medication.user_id == patient.id, Medication.active.is_(True)).order_by(Medication.scheduled_hour, Medication.scheduled_minute)
        )
    )
    if not meds:
        return
    start = today - timedelta(days=29)
    logs = list(
        await session.scalars(
            select(MedicationLog).where(MedicationLog.user_id == patient.id, MedicationLog.day >= start, MedicationLog.day <= today)
        )
    )
    by_key = {(log.medication_id, log.day): log for log in logs}
    for offset in range(30):
        day = start + timedelta(days=offset)
        for med in meds:
            existing = by_key.get((med.id, day))
            if day < today:
                if existing is None:
                    session.add(
                        MedicationLog(
                            medication_id=med.id,
                            user_id=patient.id,
                            day=day,
                            status=historical_status(day, med.slug),
                        )
                    )
                continue
            status = scheduled_status(med.scheduled_hour, med.scheduled_minute, now, existing.status if existing else None)
            if existing is None:
                session.add(MedicationLog(medication_id=med.id, user_id=patient.id, day=day, status=status))
            elif existing.status != "taken":
                existing.status = status
    await session.flush()


async def ensure_greeting(session: AsyncSession, patient: User) -> None:
    existing = await session.scalar(select(Message.id).where(Message.user_id == patient.id).limit(1))
    if existing is not None:
        return
    session.add(
        Message(
            user_id=patient.id,
            role="assistant",
            body=f"Hi {patient.preferred_name}, how are you feeling today?",
            detected_mood="calm",
            support=False,
        )
    )
    await session.flush()


def profile_payload(patient: User) -> dict:
    return {
        "name": patient.preferred_name,
        "fullName": patient.full_name,
        "email": patient.email,
        "contactName": patient.contact_name,
        "contactRole": patient.contact_role,
        "contactPhone": patient.contact_phone,
    }


def week_payload(entries: list[MoodEntry], today: date, share_mood: bool, share_words: bool) -> list[dict]:
    by_day = {entry.day: entry for entry in entries}
    days = []
    for offset in range(6, -1, -1):
        day = today - timedelta(days=offset)
        entry = by_day.get(day)
        if entry is None and day != today:
            continue
        if entry is None:
            days.append(
                {
                    "id": day.isoformat(),
                    "label": WEEKDAYS[day.weekday()],
                    "mood": "neutral",
                    "intensity": 3,
                    "reflection": "",
                    "today": True,
                    "logged": False,
                }
            )
            continue
        hide_mood = not share_mood
        days.append(
            {
                "id": day.isoformat(),
                "label": WEEKDAYS[day.weekday()],
                "mood": "neutral" if hide_mood else entry.mood,
                "intensity": 3 if hide_mood else entry.intensity,
                "reflection": "" if hide_mood or not share_words else entry.reflection,
                "today": day == today,
                "logged": not hide_mood,
            }
        )
    return days


async def adherence_payload(session: AsyncSession, patient: User, meds: list[Medication], today: date) -> dict:
    start = today - timedelta(days=29)
    logs = list(
        await session.scalars(select(MedicationLog).where(MedicationLog.user_id == patient.id, MedicationLog.day >= start, MedicationLog.day <= today))
    )
    by_day: dict[date, list[MedicationLog]] = {}
    for log in logs:
        by_day.setdefault(log.day, []).append(log)
    names = {med.id: med.name for med in meds}
    month_start = today.replace(day=1)
    month = []
    full_days = 0
    counted = 0
    for offset in range(30):
        day = start + timedelta(days=offset)
        statuses = [log.status for log in by_day.get(day, [])]
        if not statuses:
            continue
        level = day_level(statuses)
        counted += 1
        if level == "full":
            full_days += 1
        if day >= month_start:
            month.append({"day": day.day, "level": level})
    history = []
    for offset in range(5, -1, -1):
        day = today - timedelta(days=offset)
        day_logs = by_day.get(day, [])
        if not day_logs:
            continue
        taken = sum(1 for log in day_logs if log.status == "taken")
        total = len(day_logs)
        open_names = [names.get(log.medication_id, "A dose") for log in day_logs if log.status != "taken"]
        history.append(
            {
                "label": f"{day.strftime('%b')} {day.day}",
                "taken": taken,
                "total": total,
                "note": history_note(taken, total, open_names),
            }
        )
    return {
        "full": full_days,
        "total": counted,
        "percent": round((full_days / counted) * 100) if counted else 0,
        "month": month,
        "history": history,
        "caption": f"{MONTHS[today.month - 1]} adherence",
    }


async def alert_payload(session: AsyncSession, actor: User, patient: User, meds: list[Medication], logs: list[MedicationLog], entries: list[MoodEntry], today: date) -> list[dict]:
    if actor.role != "caregiver":
        return []
    acked = set(await session.scalars(select(AlertAck.alert_key).where(AlertAck.user_id == actor.id)))
    names = {med.id: med for med in meds}
    alerts = []
    for log in logs:
        if log.day != today or log.status != "missed":
            continue
        med = names.get(log.medication_id)
        if med is None:
            continue
        alerts.append(
            {
                "id": f"missed-{med.slug}",
                "severity": "important",
                "title": f"{med.name} is still open",
                "body": f"The {med.time_label} dose has not been marked taken. A gentle reminder may help.",
                "time": "Today",
                "kind": "medication",
            }
        )
    if patient.share_mood:
        heavy = [entry for entry in entries if entry.day >= today - timedelta(days=6) and entry.mood in {"stressed", "sad", "angry"}]
        if heavy:
            labels = ", ".join(WEEKDAYS[entry.day.weekday()] for entry in heavy)
            alerts.append(
                {
                    "id": "mood",
                    "severity": "watch",
                    "title": "A heavier mood showed up",
                    "body": f"Heavier feelings showed up on {labels}. The other days can still be lighter.",
                    "time": "This week",
                    "kind": "mood",
                }
            )
    yesterday = today - timedelta(days=1)
    yesterday_start = datetime.combine(yesterday, datetime.min.time()).astimezone()
    today_start = datetime.combine(today, datetime.min.time()).astimezone()
    chatted = await session.scalar(
        select(Message.id).where(
            Message.user_id == patient.id,
            Message.role == "user",
            Message.created_at >= yesterday_start,
            Message.created_at < today_start,
        )
    )
    if chatted is None:
        alerts.append(
            {
                "id": "quiet",
                "severity": "note",
                "title": "A quiet stretch",
                "body": "There was no companion chat yesterday. A full day can simply be quiet.",
                "time": "Yesterday",
                "kind": "inactivity",
            }
        )
    for alert in alerts:
        alert["acknowledged"] = alert["id"] in acked
    return alerts


async def build_state(session: AsyncSession, actor: User, today: date | None = None, now: datetime | None = None) -> dict:
    today = today or date.today()
    patient = await patient_for(session, actor)
    await refresh_medication_logs(session, patient, today, now)
    if actor.role == "patient":
        await ensure_greeting(session, patient)

    share_mood = True if actor.role == "patient" else patient.share_mood
    share_words = True if actor.role == "patient" else patient.share_reflections
    entries = list(
        await session.scalars(
            select(MoodEntry).where(MoodEntry.user_id == patient.id, MoodEntry.day >= today - timedelta(days=60)).order_by(MoodEntry.day)
        )
    )
    meds = list(
        await session.scalars(
            select(Medication).where(Medication.user_id == patient.id, Medication.active.is_(True)).order_by(Medication.scheduled_hour, Medication.scheduled_minute)
        )
    )
    logs = list(await session.scalars(select(MedicationLog).where(MedicationLog.user_id == patient.id, MedicationLog.day == today)))
    log_by_med = {log.medication_id: log for log in logs}
    messages = []
    if actor.role == "patient":
        rows = list(await session.scalars(select(Message).where(Message.user_id == patient.id).order_by(Message.created_at, Message.id)))
        messages = [
            {
                "id": str(row.id),
                "role": row.role,
                "text": row.body,
                "time": clock_label(row.created_at),
                "mood": row.detected_mood if row.role == "assistant" else None,
                "support": row.support,
            }
            for row in rows
        ]
    today_entry = next((entry for entry in entries if entry.day == today), None)
    detected = today_entry.mood if today_entry and share_mood else "calm"
    med_cards = []
    for med in meds:
        log = log_by_med.get(med.id)
        med_cards.append(
            {
                "id": med.slug,
                "name": med.name,
                "dose": med.dosage,
                "time": med.time_label,
                "status": log.status if log else "pending",
            }
        )
    return {
        "role": public_role(actor),
        "streak": streak_count({entry.day for entry in entries}, today),
        "detected": detected,
        "profile": profile_payload(patient),
        "privacy": {"shareMood": patient.share_mood, "shareReflections": patient.share_reflections},
        "notes": {"meds": patient.notify_meds, "checkin": patient.notify_checkin, "sounds": patient.notify_sounds},
        "comfort": {"dyslexia": actor.dyslexia_font, "contrast": actor.high_contrast},
        "meds": med_cards,
        "week": week_payload(entries, today, share_mood, share_words),
        "messages": messages,
        "alerts": await alert_payload(session, actor, patient, meds, logs, entries, today),
        "adherence": await adherence_payload(session, patient, meds, today),
    }


async def save_mood(session: AsyncSession, patient: User, mood: str, intensity: int, reflection: str, today: date | None = None) -> None:
    if mood not in MOODS:
        raise ValueError("Choose one of the six feelings.")
    if intensity < 1 or intensity > 5:
        raise ValueError("Intensity stays between 1 and 5.")
    today = today or date.today()
    entry = await session.scalar(select(MoodEntry).where(MoodEntry.user_id == patient.id, MoodEntry.day == today))
    if entry is None:
        session.add(MoodEntry(user_id=patient.id, day=today, mood=mood, intensity=intensity, reflection=reflection.strip()))
    else:
        entry.mood = mood
        entry.intensity = intensity
        entry.reflection = reflection.strip()
    await session.flush()


async def mark_taken(session: AsyncSession, patient: User, slug: str, today: date | None = None) -> None:
    today = today or date.today()
    med = await session.scalar(select(Medication).where(Medication.user_id == patient.id, Medication.slug == slug, Medication.active.is_(True)))
    if med is None:
        raise LookupError("That reminder was not found.")
    await refresh_medication_logs(session, patient, today)
    log = await session.scalar(select(MedicationLog).where(MedicationLog.medication_id == med.id, MedicationLog.day == today))
    if log is None:
        log = MedicationLog(medication_id=med.id, user_id=patient.id, day=today, status="taken", taken_at=datetime.now().astimezone())
        session.add(log)
    else:
        log.status = "taken"
        log.taken_at = datetime.now().astimezone()
    await session.flush()


async def add_exchange(session: AsyncSession, patient: User, text: str) -> str:
    cleaned = text.strip()
    if not cleaned:
        raise ValueError("A message needs a few words.")
    if len(cleaned) > 2000:
        raise ValueError("That message is too long to keep.")
    reply = craft_reply(cleaned, patient.preferred_name, patient.contact_name or "your emergency contact", patient.contact_phone or "local emergency services")
    session.add(Message(user_id=patient.id, role="user", body=cleaned, detected_mood=reply["mood"], support=False))
    session.add(
        Message(
            user_id=patient.id,
            role="assistant",
            body=reply["text"],
            detected_mood=reply["mood"],
            support=reply["support"],
        )
    )
    await session.flush()
    return reply["mood"]


def apply_profile(patient: User, actor: User, payload: dict) -> None:
    profile = payload.get("profile") or {}
    privacy = payload.get("privacy") or {}
    notes = payload.get("notes") or {}
    comfort = payload.get("comfort") or {}
    if "name" in profile and profile["name"]:
        patient.preferred_name = profile["name"].strip()
    if "fullName" in profile and profile["fullName"]:
        patient.full_name = profile["fullName"].strip()
    if "contactName" in profile:
        patient.contact_name = profile["contactName"].strip()
    if "contactRole" in profile:
        patient.contact_role = profile["contactRole"].strip()
    if "contactPhone" in profile:
        patient.contact_phone = profile["contactPhone"].strip()
    if "shareMood" in privacy:
        patient.share_mood = bool(privacy["shareMood"])
    if "shareReflections" in privacy:
        patient.share_reflections = bool(privacy["shareReflections"])
    if "meds" in notes:
        patient.notify_meds = bool(notes["meds"])
    if "checkin" in notes:
        patient.notify_checkin = bool(notes["checkin"])
    if "sounds" in notes:
        patient.notify_sounds = bool(notes["sounds"])
    if "dyslexia" in comfort:
        actor.dyslexia_font = bool(comfort["dyslexia"])
    if "contrast" in comfort:
        actor.high_contrast = bool(comfort["contrast"])
