from flask import Blueprint, redirect, render_template, request
from flask_login import LoginManager, UserMixin, login_user
from werkzeug.security import check_password_hash

from .db import query

bp = Blueprint("auth", __name__)
login_manager = LoginManager()
login_manager.login_view = "auth.login"


class User(UserMixin):
    def __init__(self, row):
        self.id = str(row["id"])
        self.tenant_id = row["tenant_id"]
        self.email = row["email"]


@login_manager.user_loader
def load_user(user_id):
    rows = query("SELECT id, tenant_id, email FROM users WHERE id = %s", (user_id,))
    return User(rows[0]) if rows else None


@bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        rows = query("SELECT * FROM users WHERE email = %s", (request.form["email"],))
        if rows and check_password_hash(rows[0]["password_hash"], request.form["password"]):
            login_user(User(rows[0]))
            return redirect("/")
    return render_template("login.html")
