from datetime import date, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models import Medication, MedicationLog, Message, MoodEntry, User
from app.security import hash_password
from app.services.state import DEMO_MEDS, WEEK_PATTERN

DEMO_PASSWORD = "bloom-demo"
SARAH_EMAIL = "sarah@mindbloom.app"
JORDAN_EMAIL = "jordan@mindbloom.app"


async def seed(session: AsyncSession) -> None:
    existing = await session.scalar(select(User).where(User.email == SARAH_EMAIL))
    if existing is not None:
        return
    sarah = User(
        email=SARAH_EMAIL,
        password_hash=hash_password(DEMO_PASSWORD),
        role="patient",
        preferred_name="Sarah",
        full_name="Sarah Chen",
        contact_name="Jordan Chen",
        contact_role="Parent",
        contact_phone="555-014-2290",
        share_mood=True,
        share_reflections=False,
        notify_meds=True,
        notify_checkin=True,
        notify_sounds=False,
    )
    session.add(sarah)
    await session.flush()
    session.add(
        User(
            email=JORDAN_EMAIL,
            password_hash=hash_password(DEMO_PASSWORD),
            role="caregiver",
            preferred_name="Jordan",
            full_name="Jordan Chen",
            linked_patient_id=sarah.id,
            contact_name="Sarah Chen",
            contact_role="Child",
            contact_phone="555-014-2290",
            share_mood=True,
            share_reflections=False,
        )
    )
    for slug, name, dosage, label, hour, minute in DEMO_MEDS:
        session.add(
            Medication(
                user_id=sarah.id,
                slug=slug,
                name=name,
                dosage=dosage,
                time_label=label,
                scheduled_hour=hour,
                scheduled_minute=minute,
                active=True,
            )
        )
    today = date.today()
    for offset in range(12):
        day = today - timedelta(days=11 - offset)
        if offset < 5:
            mood, intensity, reflection = "calm", 3, ""
        else:
            mood, intensity, reflection = WEEK_PATTERN[offset - 5]
        session.add(MoodEntry(user_id=sarah.id, day=day, mood=mood, intensity=intensity, reflection=reflection))
    await session.flush()
    morning = await session.scalar(select(Medication).where(Medication.user_id == sarah.id, Medication.slug == "morning"))
    if morning is not None:
        taken_at = datetime.now().astimezone().replace(hour=8, minute=5, second=0, microsecond=0)
        session.add(MedicationLog(medication_id=morning.id, user_id=sarah.id, day=today, status="taken", taken_at=taken_at))
    opened = datetime.now().astimezone().replace(hour=8, minute=10, second=0, microsecond=0)
    session.add(Message(user_id=sarah.id, role="assistant", body="Hi Sarah, how are you feeling today?", detected_mood="calm", support=False, created_at=opened))
    session.add(
        Message(
            user_id=sarah.id,
            role="user",
            body="A little quiet, but okay.",
            detected_mood="calm",
            support=False,
            created_at=opened + timedelta(minutes=2),
        )
    )
    session.add(
        Message(
            user_id=sarah.id,
            role="assistant",
            body="Quiet can still be a gentle day. I am right here with you.",
            detected_mood="calm",
            support=False,
            created_at=opened + timedelta(minutes=2),
        )
    )
    await session.flush()
