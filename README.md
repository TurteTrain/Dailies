# Dailies

Dailies connects to your Spotify account, saves your listening history, and turns it into a **daily rewind**: your top songs, top artists, top genres and the mood of your day. Share it with friends and groups, or export it as an image.

Spotify only keeps your last 50 plays, so history is lost unless someone saves it. Dailies collects it on a schedule and stores it in a database, which is what makes daily (and longer) recaps possible.

Built by Alexander Tuero, Bernardo Lopez and Cristian Ravelo for the CEN3031 Software Engineering course.

## Table of contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [How it works](#how-it-works)
- [Repository layout](#repository-layout)
- [Installation](#installation)
  - [1. Get the code](#1-get-the-code)
  - [2. Create your external accounts and keys](#2-create-your-external-accounts-and-keys)
  - [3. Backend setup](#3-backend-setup)
  - [4. Frontend setup](#4-frontend-setup)
  - [5. Alternative: use the shared development backend over SSH](#5-alternative-use-the-shared-development-backend-over-ssh)
  - [6. First run: collect and view your data](#6-first-run-collect-and-view-your-data)
- [Optional: AI mood model](#optional-ai-mood-model)
- [Running the tests](#running-the-tests)
- [API overview](#api-overview)
- [Deployment](#deployment)
- [Access for graders](#access-for-graders)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)
- [Acknowledgements](#acknowledgements)

## Features

- **Accounts:** register, log in and log out with a username and password. Users can delete their own account.
- **Spotify connection:** sign in with Spotify (OAuth) to link your listening history to your account.
- **Automatic collection:** a background job saves new plays to the database every hour, without duplicates.
- **Daily rewind:** pick any day to see your top songs, top artists and top genres, in your own timezone.
- **Mood of the day:** an AI model guesses the mood of each song (upbeat, sad, calm or angry), and the rewind shows the mood of your day.
- **3D rewind scene:** an animated scene for the rewind, with a simple view for browsers without WebGL 2 or with reduced motion turned on.
- **Export:** download your rewind as a PNG image.
- **Friends:** send and accept friend requests, and view a friend's rewind.
- **Groups:** create groups, invite members, and view a group rewind.
- **Admin tools:** admins can list all users and delete accounts, and use Django's admin site.
- **Listening history:** a table of your most recent plays.

<!-- Add screenshots here, for example: ![Daily rewind](docs/screenshots/rewind.png) -->

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, three.js (react-three-fiber), plain CSS |
| Backend | Python, Django, Django REST Framework |
| Database | PostgreSQL (SQLite is used automatically if no database is configured) |
| External APIs | Spotify Web API (listening data), Last.fm API (genre and song tags) |
| AI | ONNX Runtime with a fine-tuned MiniLM mood classifier |
| Hosting | AWS EC2 (Ubuntu 24.04), systemd timer for hourly collection |
| Testing | Django `TestCase`, Vitest |

## How it works

```
Browser (React + Vite)
   |  /api/*, /spotify/*            Vite proxies these to Django (one origin, no CORS)
   v
Django REST API + sessions  ------>  PostgreSQL
   |   ^                                  ^
   |   | OAuth code / tokens              | bulk inserts
   v   |                                  |
Spotify (login + Web API)          poll_spotify (hourly, systemd timer)
                                          |
                                          +--> Last.fm API (genres, song tags)
                                          +--> ONNX mood model
```

1. A user registers, logs in, and clicks **Connect Spotify**. Django runs the Spotify OAuth flow and stores a refresh token.
2. `python manage.py poll_spotify` (hourly on the server) refreshes each user's token, fetches the last 50 plays, and saves tracks, artists and listens. Duplicates are blocked by a database constraint.
3. The poller also looks up genres on Last.fm and tags each new track's mood.
4. The rewind API groups a user's plays for a chosen day (in their timezone) into top songs, artists, genres and mood.

Spotify passwords are never handled or stored. Dailies stores only a refresh token granted by Spotify, and Dailies account passwords are stored as salted hashes.

## Repository layout

```
Dailies/
├── frontend/              React app (src/rewind, friends, groups, homepage, loginPage, ...)
├── backend/
│   ├── manage.py
│   ├── requirements.txt          core dependencies
│   ├── requirements-ml.txt       optional: mood model dependencies
│   ├── .env.example              copy to .env and fill in
│   ├── config/                   Django settings and root URLs
│   └── dailies/                  models, API, Spotify and Last.fm clients, rewind logic,
│                                 mood model, management commands, tests
├── deploy/                hourly collector on EC2 (systemd service and timer)
└── ml/mood/               training code and notes for the mood model
```

## Installation

These instructions assume a Linux environment (Ubuntu 24.04 was used for development).

### Prerequisites

- **Git**
- **Python 3.12 or newer** with the venv module (`sudo apt install python3-venv`)
- **Node.js 22** (Node 20.19+ also works). Ubuntu's default Node 18 is too old. Install Node 22 with [nvm](https://github.com/nvm-sh/nvm): `nvm install 22`
- **PostgreSQL** (`sudo apt install postgresql postgresql-contrib`), recommended for running the backend locally. If you don't set `DB_NAME` in `.env`, the backend uses SQLite instead, which needs no setup.
- A **Spotify account** and a **Spotify for Developers** account (for listening history and artists)
- A **Last.fm API key** (needed for the genres and moods features)

You can run everything locally (steps 3 and 4), or run only the frontend locally and use the shared development backend over SSH (step 5, requires SSH access).

### 1. Get the code

```bash
git clone https://github.com/TurteTrain/Dailies.git
cd Dailies
```

### 2. Create your external accounts and keys

**Spotify app** (skip if you only use the shared backend in step 5):

1. Open the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and click **Create app**.
2. Add this redirect URI exactly, then click **Add** and scroll down to **Save**:
   ```
   http://127.0.0.1:8000/callback
   ```
   It must be `http`, use `127.0.0.1` (not `localhost`), and have no trailing slash.
3. Select **Web API** when asked which APIs you plan to use.
4. Copy the **Client ID** and **Client Secret** from the app's settings.
5. Under **User Management**, add the email of every Spotify account that will log in. Apps in development mode only allow listed users.

**Last.fm key:** create an API account at [last.fm/api](https://www.last.fm/api), leave the callback URL blank, and copy the API key.

### 3. Backend setup

From the repository root:

```bash
python3 -m venv venv
source venv/bin/activate
cd backend
pip install -r requirements.txt
cp .env.example .env
```

Your shell prompt should now start with `(venv)`, which shows you are working inside the Python virtual environment. Activate it again in every new terminal with `source venv/bin/activate` from the repository root.

**Create the database** (skip this to use SQLite):

```bash
sudo -u postgres psql
```

```sql
CREATE USER dailies WITH PASSWORD 'choose-a-password';
CREATE DATABASE dailies OWNER dailies;
ALTER USER dailies CREATEDB;   -- lets the test suite create a temporary database
\q
```

**Edit `backend/.env`** with a text editor and set these variables:

| Variable | Value |
|---|---|
| `DJANGO_SECRET_KEY` | Generate one with `python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"`. If the key contains a `#`, wrap it in single quotes |
| `DEBUG` | `True` for local development (the default is `False`) |
| `ALLOWED_HOSTS` | `127.0.0.1,localhost` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT` | `dailies`, `dailies`, your password, `127.0.0.1`, `5432`. Leave all five unset to use SQLite. If you set `DB_NAME`, set all five |
| `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` | From the Spotify dashboard |
| `SPOTIFY_REDIRECT_URI` | `http://127.0.0.1:8000/callback` (must match the dashboard exactly) |
| `FRONTEND_URL` | `http://127.0.0.1:5173` (include `http://`) |
| `LASTFM_API_KEY` | Your Last.fm key |

Never commit `.env`. It is listed in `.gitignore`.

**Create the tables, an admin account, and start the server:**

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

You should see `Starting development server at http://127.0.0.1:8000/`. Leave it running. In any later session, start the backend again with `python manage.py runserver` from `backend/` with the virtual environment active.

### 4. Frontend setup

In a **second terminal**, from the repository root:

```bash
cd frontend
npm install
npm run dev
```

Open **http://127.0.0.1:5173** in your browser (plain `http`, and `127.0.0.1` rather than `localhost`). The dev server forwards `/api` and `/spotify` requests to Django on port 8000, so the backend must be running.

Run `npm install` again after pulling new changes, since dependencies change between versions.

### 5. Alternative: use the shared development backend over SSH

Use this instead of step 3 if you don't want to run the backend yourself. It needs SSH access to the project's development server. To get access, send your SSH **public** key to one of the developers.

1. Make sure nothing else on your computer is using port 8000.
2. Open the tunnel (replace the key path with the path to your private key):
   ```bash
   ssh -i ~/.ssh/id_ed25519 -L 8000:127.0.0.1:8000 -o ServerAliveInterval=60 ubuntu@18.117.99.232
   ```
   Add `-v` for verbose output if the connection fails. Keep this terminal open: the tunnel only exists while the SSH session does.
3. Set up and run the frontend as in [step 4](#4-frontend-setup), and open http://127.0.0.1:5173.

Your computer's port 8000 now reaches the Django server on the instance. If requests fail with "connection refused", the Django development server is not running on the instance. Start it from the SSH session:

```bash
cd /home/ubuntu/Dailies/backend
../venv/bin/python manage.py runserver 127.0.0.1:8000
```

Only Spotify accounts that are on the Spotify app's allowlist can log in (see [Access for graders](#access-for-graders)).

### 6. First run: collect and view your data

1. Open http://127.0.0.1:5173 and **register** an account.
2. Click **Connect Spotify**, approve access, and you return to the app.
3. Fetch your listening data. From `backend/` with the virtual environment active:
   ```bash
   python manage.py poll_spotify
   ```
   You should see `<spotify_id>: fetched N plays`. Run it again whenever you want newer plays. On the server it runs automatically every hour.
4. Refresh the app and open the **daily rewind**.

Spotify only returns your last 50 plays, so a new account starts with a small history. To try every feature with sample data, run:

```bash
python manage.py seed_demo <your_spotify_id> --count 120
```

You can find your Spotify ID in the Django admin at http://127.0.0.1:8000/admin/ under **Spotify users**. The sample tracks are prefixed `seed_`.

Create friends and groups by registering a second account in a private browser window.

## Optional: AI mood model

The mood of the day comes from a small model that reads a song's title, artist and Last.fm tags. Its files are already in the repository, but the packages to run it are optional:

```bash
pip install -r requirements-ml.txt
```

Run `python manage.py poll_spotify` and look for `mood: tagged N tracks`. Without the packages, the poller still works, prints `mood: model not installed, skipping`, and leaves moods empty.

The model picks one of 4 moods and is correct about 42% of the time overall (25% is random guessing), and about 51% when it is confident, which is why only confident guesses count toward the mood of the day. Details, training code and results are in [`ml/mood/README.md`](ml/mood/README.md).

## Running the tests

**Backend** (from `backend/`, with the virtual environment active):

```bash
python manage.py test dailies
```

**Frontend** (from `frontend/`):

```bash
npm test
npm run lint
```

External services (Spotify, Last.fm) are mocked, so no keys are needed to run the tests.

## API overview

All endpoints return JSON. The API uses Django session cookies, with a CSRF token sent in the `X-CSRFToken` header on non-GET requests.

| Area | Endpoints |
|---|---|
| Accounts | `GET /api/csrf`, `POST /api/register`, `POST /api/login`, `POST /api/logout`, `GET /api/me`, `POST /api/delete_user` |
| Listening data | `GET /api/listens`, `GET /api/rewind?date=YYYY-MM-DD&tz=Area/City` |
| Spotify login | `GET /spotify/login`, `GET /callback` (browser redirects) |
| Friends | `GET /api/friends`, `POST /api/friends/request`, `POST /api/friends/accept`, `GET /api/friends/<id>/rewind` |
| Groups | `GET/POST /api/groups`, `GET /api/groups/<id>`, `POST /api/groups/<id>/invite`, `/leave`, `GET /api/groups/<id>/rewind`, `POST /api/groups/invites/accept`, `/decline` |
| Admin | `GET /api/admin/users`, `POST /api/delete_admin` (admins only), and Django's `/admin/` site |

## Deployment

The hourly collector runs on an AWS EC2 instance (Ubuntu 24.04) with PostgreSQL and a systemd timer. Step-by-step instructions, including updating the server after a merge, are in [`deploy/README.md`](deploy/README.md).

The web interface is not publicly hosted. It is reached locally, with the backend either running on your machine or on the server through an SSH tunnel (see [step 5](#5-alternative-use-the-shared-development-backend-over-ssh)).

## Access for graders

Test accounts, Spotify access and API keys are **not** stored in this repository. They are provided in the project report and with the submission.

- **Spotify:** apps in development mode only let allowlisted Spotify accounts log in. Either use the provided test account, or ask the team to add your Spotify email under the app's User Management.
- **API keys:** you can either use the keys provided with the submission in `backend/.env`, or create your own Spotify app and Last.fm key by following [step 2](#2-create-your-external-accounts-and-keys).
- **Server access:** only needed for [step 5](#5-alternative-use-the-shared-development-backend-over-ssh). Running everything locally does not require it.

## Troubleshooting

| Problem | Cause and fix |
|---|---|
| `externally-managed-environment` when running `pip` | The virtual environment is not active. Run `source venv/bin/activate` from the repository root |
| `KeyError: 'DJANGO_SECRET_KEY'` or `'SPOTIFY_REDIRECT_URI'` | `.env` is missing, in the wrong folder (it belongs in `backend/`), or the variable is not set |
| `.env` changes have no effect | Restart `runserver`. It does not reload `.env` |
| Vite fails with `styleText` or a syntax error | Node is too old. Install Node 22 |
| `Failed to resolve import "three"` or a blank page | Run `npm install` in `frontend/`, then restart `npm run dev` |
| `Bad Request (400)` from Django | The host you are using is missing from `ALLOWED_HOSTS` |
| Spotify says "Not matching configuration" | The redirect URI in `.env` and the dashboard must match exactly, and **Save** must be clicked in the dashboard |
| `State mismatch` after approving on Spotify | You mixed `localhost` and `127.0.0.1`. Use `127.0.0.1` everywhere |
| Spotify shows 403 or "user not registered" | Add the account's email under **User Management** in the Spotify app |
| Redirected to a broken URL after Spotify login | `FRONTEND_URL` must start with `http://` |
| `relation ... does not exist` | Run `python manage.py migrate` |
| `Address already in use` | Another process is using port 8000 or 5173. Stop it, or stop your local Django before using the SSH tunnel |
| SSH hangs, or `Permission denied (publickey)` | The server's firewall may not allow your current IP, the instance's IP changed, or the key path is wrong |
| Tests fail with a permission error creating a database | Run `ALTER USER dailies CREATEDB;` in `psql`, or leave `DB_NAME` unset to use SQLite |
| The rewind shows the flat version instead of the 3D scene | The browser has no WebGL 2, or reduced motion is turned on in the operating system |

## Contributing

- Work on a feature branch and open a pull request. Do not commit directly to `master`.
- Run the backend and frontend tests before opening a pull request.
- If you change `models.py`, run `python manage.py makemigrations` and commit the migration in the same pull request.
- If you add a Python or npm dependency, update `requirements.txt` or `package.json`.
- Never commit secrets (`.env`, API keys, tokens). Use `.env.example` for placeholder values.

## Acknowledgements

- [Spotify Web API](https://developer.spotify.com/documentation/web-api) and [Last.fm API](https://www.last.fm/api)
- Mood model: [sentence-transformers/all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) (Apache-2.0), fine-tuned on the [MuSe dataset](https://zenodo.org/record/4281165) (Akiki and Burghardt, 2021, CC-BY-4.0)
- [React](https://react.dev), [Vite](https://vite.dev), [three.js](https://threejs.org) with [react-three-fiber](https://r3f.docs.pmnd.rs), [Django](https://www.djangoproject.com) and [Django REST Framework](https://www.django-rest-framework.org)
