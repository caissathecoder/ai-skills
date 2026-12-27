import os

import yaml

with open("config.yaml") as f:
    SETTINGS = yaml.safe_load(f)

SECRET_KEY = os.environ.get("SECRET_KEY", "docchat-dev")
DEBUG = os.environ.get("DEBUG", "1") == "1"
DATABASE_URL = os.environ["DATABASE_URL"]
LLM_URL = os.environ["LLM_URL"]
LLM_KEY = os.environ["LLM_KEY"]
UPLOAD_DIR = os.path.abspath("uploads")
