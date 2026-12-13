# VoiceBridge – AAC Communication Platform
![VoiceBridge Project Cover](VoiceBridge_cover.png)

VoiceBridge is an academic  project exploring an Augmentative and Alternative Communication (AAC) platform for children and other people who rely on visual or voice-assisted communication.

Caregivers can create personalized communication boards in a web dashboard. A companion Android tablet application presents those boards as tappable icons, plays recorded audio or text-to-speech fallback, and can keep locally cached boards available when the device is offline.

> **Academic prototype:** VoiceBridge is a learning and demonstration project, not a clinically validated medical device or a substitute for professional speech-language support. Use synthetic data in demonstrations. Do not commit real children's names, dates of birth, private notes, photos, voice recordings, access tokens, or production credentials.

## Project at a glance

- **Caregiver dashboard:** manage child profiles, create communication boards, arrange icons in a grid, and manage image/audio assets.
- **Tap-to-speak Android app:** children can select communication icons; selected items are collected in a sentence strip and played in sequence.
- **Audio support:** recorded audio playback with Android text-to-speech fallback when an audio file is unavailable.
- **Offline data:** Android stores board and icon data locally with Room (SQLite) and synchronizes changes with the backend.
- **Caregiver tools:** account management, board version snapshots, interaction analytics, care notes, and multi-factor authentication support.

## Architecture

```mermaid
flowchart LR
    C[Caregiver] --> W[React Web Dashboard]
    W <-->|REST API / JWT| B[Django REST Backend]
    A[Android AAC Tablet App] <-->|REST API / Sync| B
    B <--> P[(PostgreSQL)]
    A <--> L[(Room / SQLite Local Cache)]
    A --> S[Audio Playback / Text-to-Speech]
```

## Main capabilities

### Caregiver web dashboard

- Caregiver registration, login, and profile management.
- Child profile management.
- Create and edit communication boards.
- Configure board dimensions and place icons using drag-and-drop.
- Upload categorized icon images and recorded audio.
- View icon interaction analytics.
- Add private care-journal notes.
- Configure time-based one-time-password (TOTP) multi-factor authentication.

### Android AAC application

- Caregiver device setup and child selection.
- Browse the child's available communication boards.
- Tap communication icons for immediate audio feedback.
- Build a sentence strip from multiple selected icons and play the sequence.
- Use recorded audio when available and text-to-speech as a fallback.
- Cache boards and icon details locally with Room/SQLite.
- Synchronize board updates through Retrofit and Android WorkManager.

### Backend API

- Django and Django REST Framework API.
- PostgreSQL persistence.
- JWT-based authentication and refresh tokens.
- Caregiver-scoped child and board data.
- Board version snapshots.
- Incremental board synchronization endpoint.
- Image/audio upload validation and size limits.
- Interactive API documentation via Swagger UI.

## Technology stack

- Frontend: React.js, JavaScript, CSS
- Backend: Python, Django REST Framework
- Android: Java
- iOS: Swift
- Database: PostgreSQL
- Containerization: Docker

## Repository structure

```text
VoiceBridge/
├── README.md
├── .gitignore
├── .env.example
├── docker-compose.yml
│
├── voicebridge-backend/
│   ├── manage.py
│   ├── requirements.txt
│   ├── .env.example
│   ├── config/
│   ├── accounts/
│   ├── boards/
│   ├── icons/
│   ├── analytics/
│   ├── community/
│   ├── notifications/
│   └── sync/
│
├── voicebridge-frontend/
│   ├── package.json
│   ├── public/
│   └── src/
│
└── voicebridge-android/
    ├── build.gradle
    ├── settings.gradle
    └── app/src/main/
```

## Run locally with Docker Compose

### Prerequisites

- Docker Desktop with Docker Compose.
- Git.
- For Android development: Android Studio and a configured Android SDK.

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd VoiceBridge
```

### 2. Create a local environment file

Copy `.env.example` to `.env` in the repository root, then replace the placeholder password and Django secret key with your own local values.

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Never commit `.env`. The repository `.gitignore` excludes it.

### 3. Start the services

```bash
docker compose up --build
```

The development services are exposed at:

- React caregiver dashboard: `http://localhost:3000`
- Django API: `http://localhost:8000`
- Swagger API documentation: `http://localhost:8000/api/docs/`
- PostgreSQL: `localhost:5432`

The backend container runs database migrations on startup. Create a caregiver/admin account in a second terminal:

```bash
docker compose exec backend python manage.py createsuperuser
```

Stop the services with `Ctrl+C`, or run:

```bash
docker compose down
```

To remove the local database volume as well, use `docker compose down -v`. This permanently deletes the local PostgreSQL data.

## Run components without Docker

### Backend

1. Install Python 3.11.
2. Create and activate a virtual environment inside `voicebridge-backend`.
3. Install dependencies:

```bash
pip install -r requirements.txt
```

4. Create `voicebridge-backend/.env` from `voicebridge-backend/.env.example` and set the local PostgreSQL connection details and a private Django secret key.
5. Run migrations and start Django:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### Web dashboard

In a separate terminal:

```bash
cd voicebridge-frontend
npm install
npm start
```

The dashboard uses `REACT_APP_API_URL` to locate the backend. Its development default is `http://localhost:8000/api/v1`.

### Android tablet app

1. Open the `voicebridge-android` directory in Android Studio.
2. Allow Gradle to sync the project.
3. Run the app on an Android device or emulator.
4. On the one-time setup screen, enter the backend base URL and caregiver credentials, then provide the relevant child ID.

For the standard Android Emulator, the host computer is reachable at `http://10.0.2.2:8000/`. A physical tablet needs to use the development computer's reachable LAN address, and the Android network security configuration must explicitly allow that development host for local HTTP testing. Use HTTPS for deployed environments.

To build a debug APK from Windows:

```powershell
.\gradlew.bat assembleDebug
```

On macOS/Linux:

```bash
./gradlew assembleDebug
```

The generated APK is a build artifact and is intentionally not included in this source repository.

## Development notes and current limitations

- This repository contains an academic prototype; it has not been presented as a production-ready or clinically validated communication product.
- Some frontend routes (including community-template detail, sync settings, and general settings) are placeholders in the current React routing.
- The backend `sync` and `notifications` app directories contain scaffold code; board synchronization is implemented through the boards API.
- Automated test files are present but require broader test coverage before the project can be considered production-ready.
- The included Capacitor iOS wrapper has not been build-verified as part of this repository preparation.
- The local Docker Compose configuration is intended for development only. Production deployment requires HTTPS, production-grade secrets, restricted CORS/hosts, secure storage, backups, and deployment-specific configuration.

## Privacy and security

VoiceBridge may process sensitive information about children and caregivers. For a public repository:

- Use synthetic demonstration records only.
- Never commit `.env`, database files, private notes, uploaded photos, voice recordings, or real user data.
- Keep Django `SECRET_KEY`, database passwords, and JWT-related secrets outside source control.
- Do not publish production credentials or private server addresses.
- Use HTTPS and a properly configured production environment before any real deployment.

## Academic project

### Team Collaboration

VoiceBridge was developed collaboratively by a three-member team as part of the **Object Oriented Programming II: Visual and Web Programming Lab**. All team members actively participated in the development process, contributing to frontend development, backend development, Android application development, system integration, and testing. The project reflects our collective effort, teamwork, and practical application of software engineering concepts.
