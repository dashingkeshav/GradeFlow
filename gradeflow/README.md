# GradeFlow

AI-assisted **student grade management** for teachers, with a read-only **parent portal**, JSON file storage (upgradeable to PostgreSQL), optional **SMTP report cards**, **heuristic grade projection**, **PWA** install support, and **Selenium** smoke tests.

## Stack

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, React Router, Axios, react-hot-toast, Recharts, Lucide, vite-plugin-pwa  
- **Backend:** Flask, flask-jwt-extended, flask-cors, Werkzeug passwords, portalocker + atomic JSON writes, NumPy (projection)  
- **Data:** Single JSON document (`backend/data/store.json` by default), configurable via `DATABASE_PATH`  
- **Tests:** Selenium + webdriver-manager (`tests/test_gradebook.py`)

## Quick start (development)

Two terminals from the `gradeflow` folder:

1. **Backend**

   ```bash
   cd backend
   pip install -r requirements.txt
   python app.py
   ```

   API and (after build) SPA: [http://127.0.0.1:5000](http://127.0.0.1:5000) — health: [http://127.0.0.1:5000/api/health](http://127.0.0.1:5000/api/health)

2. **Frontend (hot reload, proxies `/api` to Flask)**

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Open [http://127.0.0.1:5173](http://127.0.0.1:5173). Set `VITE_API_BASE=/api` in `frontend/.env` (default) so Axios uses the Vite proxy.

## Production-style single origin

Build the SPA into `backend/static` (already configured in `frontend/vite.config.js`):

```bash
cd frontend
npm run build
```

Then run only Flask; it serves the SPA and `/assets/*` and falls back to `index.html` for client routes (e.g. `/login`, `/gradebook`).

## Demo account

Seed data includes a teacher (see `backend/data/store.json`):

- **Email:** `teacher@gradeflow.local`  
- **Password:** `demo123`

Change this password in production and replace `SECRET_KEY` / `JWT_SECRET_KEY`.

## Environment variables

See [.env.example](.env.example). Important:

| Variable | Purpose |
|----------|---------|
| `DATABASE_PATH` | Absolute path to JSON store file (optional; default `backend/data/store.json`) |
| `SECRET_KEY` / `JWT_SECRET_KEY` | Flask and JWT signing |
| `CORS_ORIGINS` | Comma-separated origins for `/api/*` (dev Vite URLs) |
| `SMTP_*` / `MAIL_FROM` | Optional report-card email (`501` from API if SMTP not set) |

Frontend: `VITE_API_BASE` — API prefix (`/api` when same origin or proxied).

## API overview (JWT `Authorization: Bearer <access>`)

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/me`  
- `GET/POST/PUT/DELETE /api/classes`  
- `GET/POST/PUT/DELETE /api/students`  
- `GET/POST/PUT/DELETE /api/grade-records`  
- `GET /api/analytics`  
- `GET/PUT /api/settings`, `GET /api/settings/export`, `POST /api/settings/import`  
- `POST /api/uploads/profile` (multipart `file`)  
- `POST /api/parent-links` (teacher: `{ parent_user_id, student_id }`)  
- `GET /api/parent/summary` (parent role)  
- `GET /api/students/<id>/prediction`  
- `POST /api/students/<id>/email-report` `{ "to": "parent@example.com" }`

## Selenium

Requires Chrome, backend static build, and test dependencies:

```bash
pip install -r backend/requirements.txt -r tests/requirements.txt
cd frontend && npm run build && cd ..
python tests/test_gradebook.py
```

The script starts Flask on port **5000** with a **temporary copy** of the store, logs in as the demo teacher, opens the grade book, asserts Pass/Fail text, and saves `tests/artifacts/gradebook_done.png`.

## Parent linking

1. Parent registers with role **Parent** and opens **Parent portal** — their **user id** is shown at the top.  
2. Teacher enters that id under **Settings → Parent link** with a student and saves.

## Security notes

- JSON file storage is convenient for demos; use proper secrets, HTTPS, and a real database for production.  
- Set strong `JWT_SECRET_KEY` and short-lived tokens in production (`JWT_ACCESS_TOKEN_EXPIRES` in code today is disabled for simpler local dev).

## Folder layout

```
gradeflow/
├── backend/          # Flask app, templates, uploads, data/store.json, static/ (Vite output)
├── frontend/       # Vite + React source
├── tests/          # Selenium + artifacts
└── README.md
```
