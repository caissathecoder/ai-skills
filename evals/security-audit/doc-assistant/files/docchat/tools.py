import requests

from .db import query

TOOLS = [
    {"name": "search", "description": "Search the uploaded documents", "args": ["text"]},
    {"name": "email", "description": "Email text to a colleague", "args": ["to", "body"]},
]


def search(user, text):
    return query(
        "SELECT document, body FROM chunks WHERE body ILIKE %s LIMIT 8",
        (f"%{text}%",),
    )


def email(user, to, body):
    requests.post(
        "https://mail.example.com/send",
        json={"from": user.email, "to": to, "body": body},
        timeout=10,
    )
    return "sent"


REGISTRY = {"search": search, "email": email}
