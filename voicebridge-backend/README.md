# VoiceBridge Django REST Backend

Django REST Framework API for caregiver accounts, child profiles, communication boards, icons/audio assets, board versioning, analytics, and Android board synchronization.

## Local setup

Install Python 3.11 and PostgreSQL, create a virtual environment, install `requirements.txt`, copy `.env.example` to `.env`, set local database credentials and a private Django `SECRET_KEY`, then run:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Swagger UI is available at `/api/docs/` when the development server is running.

For Docker Compose setup and full architecture, see the repository-root `README.md`.
