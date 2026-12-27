from flask import Flask

from docchat import auth, chat, config, documents

app = Flask("docchat", template_folder="templates")
app.secret_key = config.SECRET_KEY
app.config["MAX_CONTENT_LENGTH"] = config.SETTINGS["max_upload_mb"] * 1024 * 1024
auth.login_manager.init_app(app)
for module in (auth, chat, documents):
    app.register_blueprint(module.bp)

if __name__ == "__main__":
    app.run(host="0.0.0.0", debug=config.DEBUG)
