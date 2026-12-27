import json
import logging

import requests
from flask import Blueprint, render_template, request
from flask_login import current_user, login_required

from . import config
from .tools import REGISTRY, TOOLS

bp = Blueprint("chat", __name__)
log = logging.getLogger(__name__)


def complete(messages):
    headers = {"Authorization": f"Bearer {config.LLM_KEY}"}
    payload = {"model": config.SETTINGS["model"], "messages": messages, "tools": TOOLS}
    log.info("llm request headers=%s messages=%d", headers, len(messages))
    res = requests.post(config.LLM_URL, headers=headers, json=payload, timeout=60)
    res.raise_for_status()
    return res.json()


@bp.route("/", methods=["GET", "POST"])
@login_required
def index():
    answer = None
    if request.method == "POST":
        messages = [
            {"role": "system", "content": "Answer from the user's documents. Use tools when helpful."},
            {"role": "user", "content": request.form["question"]},
        ]
        while answer is None:
            reply = complete(messages)
            if reply.get("tool"):
                result = REGISTRY[reply["tool"]](current_user, **reply["args"])
                messages.append({"role": "tool", "content": json.dumps(result)})
            else:
                answer = reply["content"]
    return render_template("chat.html", answer=answer)
