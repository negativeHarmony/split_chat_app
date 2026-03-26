# chat_app

A real-time chat application with a Django backend and a React Native (Expo) mobile client. Users can sign up, add friends, and send text messages, images, and voice notes — all over WebSockets.

## Tech Stack

**Backend**
- Django 6 + Django REST Framework
- Django Channels + Redis for WebSocket support
- Daphne as the ASGI server
- AWS Cognito for authentication (JWT verification)
- SQLite by default, PostgreSQL when configured
- Pillow for image handling

**Mobile App**
- React Native via Expo (SDK 54)
- React Navigation (native stack + bottom tabs)
- Zustand for state management
- Axios for HTTP, native WebSocket for real-time
- expo-av, expo-image-picker, expo-secure-store, etc.

## Project Structure

```
chat_app/
├── api/                  # Django backend
│   ├── core/             # Project settings, ASGI config, auth, URLs
│   ├── chat/             # Main app — models, views, serializers, consumers
│   ├── data/             # SQLite DB lives here
│   ├── media/            # Uploaded thumbnails, images, audio
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── requirements.txt
└── app/                  # Expo / React Native client
    ├── src/
    │   ├── screens/      # Splash, SignIn, SignUp, Home, Messages, Search, etc.
    │   ├── core/         # API client, global store, Cognito helpers, utils
    │   └── common/       # Shared UI components
    ├── App.jsx
    └── package.json
```

## Running the Backend

### With Docker (easiest)

From the `api/` directory:

```bash
docker compose up
```

This spins up the API on port 80 and Redis on 6379. It runs migrations automatically before starting Daphne.

### Without Docker

You'll need Python 3.12+ and a Redis instance running locally (default `localhost:6379`).

```bash
cd api
python -m venv virt
source virt/bin/activate
pip install -r requirements.txt
python manage.py migrate
daphne -b 0.0.0.0 -p 8000 core.asgi:application
```

By default it uses SQLite. If you want PostgreSQL, set these env vars: `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_PORT`.

For Redis (required for Channels), you can configure `REDIS_HOST` and `REDIS_PORT` if they're not at the defaults.

## Running the Mobile App

```bash
cd app
npm install
npx expo start
```

Then scan the QR code with Expo Go, or press `i` / `a` to launch in a simulator.

**Important:** You need to update the API base URL in `app/src/core/api.js` to point at whatever machine is running the backend (your local IP, a server, etc.). The WebSocket connection uses the same host.

## Features

- Sign up / sign in via AWS Cognito
- Search for other users and send friend requests
- Accept or decline incoming requests
- Real-time messaging over WebSockets (text, images, voice notes)
- Typing indicators
- Profile picture uploads
- Paginated message history

## Environment Variables (Backend)

| Variable | Description | Default |
|----------|-------------|---------|
| `DEBUG` | Django debug mode | `True` |
| `REDIS_HOST` | Redis hostname | `127.0.0.1` |
| `REDIS_PORT` | Redis port | `6379` |
| `DB_HOST` | PostgreSQL host (omit to use SQLite) | — |
| `DB_NAME` | PostgreSQL database name | — |
| `DB_USER` | PostgreSQL user | — |
| `DB_PASSWORD` | PostgreSQL password | — |
| `DB_PORT` | PostgreSQL port | `5432` |

## Notes

- Cognito User Pool and App Client IDs are configured in `api/core/settings.py` and `app/src/core/cognito.js`. You'll need your own Cognito setup if you're forking this.
- CORS is wide open (`CORS_ALLOW_ALL_ORIGINS = True`) and `ALLOWED_HOSTS` is `['*']` — don't leave that in production.
- The Docker setup maps host port 80 to the container's 8000, so adjust if something else is already on 80.
