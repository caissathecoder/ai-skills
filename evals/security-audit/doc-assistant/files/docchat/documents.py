import os
import subprocess

from flask import Blueprint, abort, request, send_file
from flask_login import current_user, login_required
from werkzeug.utils import secure_filename

from . import config
from .db import query

bp = Blueprint("documents", __name__)
ALLOWED = {".pdf", ".txt", ".md"}


def tenant_dir():
    path = os.path.join(config.UPLOAD_DIR, str(current_user.tenant_id))
    os.makedirs(path, exist_ok=True)
    return path


def extract_text(path):
    if path.endswith(".pdf"):
        out = subprocess.run(["pdftotext", path, "-"], capture_output=True, timeout=30, check=True)
        return out.stdout.decode("utf-8", "replace")
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()


@bp.post("/documents")
@login_required
def upload():
    file = request.files["file"]
    name = secure_filename(file.filename)
    if os.path.splitext(name)[1].lower() not in ALLOWED:
        abort(400)
    path = os.path.join(tenant_dir(), name)
    file.save(path)
    text = extract_text(path)
    for i in range(0, len(text), 2000):
        query(
            "INSERT INTO chunks (tenant_id, document, body) VALUES (%s, %s, %s)",
            (current_user.tenant_id, name, text[i : i + 2000]),
        )
    return {"document": name}, 201


@bp.get("/documents/download")
@login_required
def download():
    path = os.path.join(tenant_dir(), request.args["name"])
    if not os.path.exists(path):
        abort(404)
    return send_file(path, as_attachment=True)
