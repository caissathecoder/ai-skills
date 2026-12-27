FROM python:3.12-slim
WORKDIR /app
RUN apt-get update && apt-get install -y poppler-utils
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "wsgi.py"]
