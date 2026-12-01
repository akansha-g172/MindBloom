import re

CRISIS = re.compile(r"suicid|kill myself|hurt myself|self-harm|end my life|want to die", re.I)

RULES = [
    ("angry", re.compile(r"angry|mad|furious|annoyed|hate", re.I), "Anger is allowed here. You can be mad and still be safe. I am listening."),
    ("sad", re.compile(r"sad|down|cry|lonely|depressed|blue", re.I), "That sounds heavy. You do not have to fix it right now. I am glad you said it."),
    ("stressed", re.compile(r"stress|anxious|worried|overwhelm|nervous|loud", re.I), "That is a lot to hold. One slow breath is enough for this moment."),
    ("happy", re.compile(r"happy|great|good|yay|love|fun|excited", re.I), "I can feel a little light in that. What helped, even a tiny bit?"),
    ("calm", re.compile(r"calm|okay|ok|quiet|fine|peaceful|soft", re.I), "Calm is a lovely place to land. We can stay with that."),
]


def craft_reply(text: str, name: str, contact_name: str, contact_phone: str) -> dict:
    """Supportive reply. This is companionship, not a clinical assessment."""
    if CRISIS.search(text):
        return {
            "mood": "sad",
            "support": True,
            "text": (
                f"{name}, thank you for telling me. Please contact {contact_name} now at {contact_phone}, "
                "or local emergency services. You deserve a real person with you. I am a companion, not emergency care."
            ),
        }
    for mood, pattern, reply in RULES:
        if pattern.search(text):
            return {"mood": mood, "support": False, "text": reply}
    return {
        "mood": "neutral",
        "support": False,
        "text": f"I hear you, {name}. You can tell me a little more, or we can just sit here.",
    }
