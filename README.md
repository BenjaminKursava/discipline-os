# Discipline OS

A production-grade **Personal Productivity + Daily Routine + Office Work + Discipline Tracking** system — not a todo app, but a full day-scheduler, office tracker, habit/learning/project tracker, doomscrolling-prevention and focus system with analytics, notifications and reporting.

> **Stack:** React 19 (Vite) · Tailwind v4 · ShadCN UI · React Query · Recharts · Laravel 12 REST API · Sanctum · Spatie permissions · MySQL · Queues · Scheduler

---

## Features

| Module | Highlights |
| --- | --- |
| **Auth & users** | Register, login, logout, email verification, password reset, 4 roles (admin/manager/employee/personal), profile + settings |
| **Tasks** | Daily **timeline** + **table** views, 7 categories, 4 priorities, 6 statuses, complete/reset/duplicate/move/archive, optimistic checkbox with sound + animation |
| **Scheduler** | Day/week/month **planners**, **drag-and-drop** rescheduling, **recurring routines** (daily/weekly/monthly/custom) auto-generated nightly |
| **Office work** | Attendance (check-in/out, late detection, **break tracking**, hours), office tasks, meetings, **manager team** view (assign, attendance + productivity reports) |
| **Health** | Habits with **streaks**, weekly tracking, daily check-in |
| **Learning** | Learning goals, time logging, hours/progress/streaks |
| **Projects** | Side/freelance/startup projects with **milestones** and auto progress |
| **Focus & distractions** | **Pomodoro** timer (active task, fullscreen, motivation), **doomscrolling tracker** with live timers, **focus-alert popup**, 10/30-min thresholds, daily/weekly reports |
| **Dashboard** | 5 score rings (productivity/focus/health/learning/work-life-balance), widget grid, **Recharts** analytics |
| **Notifications** | In-app notification center, reminder sweeps (upcoming/missed/inactivity) every 5 min |
| **Reports** | Daily/weekly/monthly summaries with **PDF + Excel export** |
| **Calendar** | Month view combining tasks + meetings |
| **UX** | Dark/light mode, responsive, toast notifications, browser notifications + sound |

## Architecture

```
discipline-os/
├─ frontend/         React SPA (Vite) — feature-sliced (src/features/*)
├─ backend/          Laravel 12 REST API (/api/v1)
│  ├─ app/Http/Controllers   thin controllers
│  ├─ app/Services           business logic (Dashboard, Reminder, Report, RecurringTaskGenerator)
│  ├─ app/Models             Eloquent models
│  └─ app/Http/Resources     response shaping
├─ docker/           nginx config
└─ docker-compose.yml
```

Layering: **Route → FormRequest (validation) → Controller (thin) → Service → Model → API Resource**. Authorization via Policies + Spatie roles.

## Demo accounts

After seeding, log in with password **`password`**:

| Email | Role |
| --- | --- |
| `admin@discipline.test` | Admin |
| `manager@discipline.test` | Manager (sees Team tab) |
| `employee@discipline.test` | Employee |
| `personal@discipline.test` | Personal |

---

## Running locally (Laravel Herd / XAMPP)

**Prerequisites:** PHP 8.3+ & Composer (e.g. Laravel Herd), Node 20+, MySQL 8.

**1. Database** — create the schema:
```sql
CREATE DATABASE discipline_os CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

**2. Backend:**
```bash
cd backend
composer install
cp .env.example .env          # set DB_* credentials
php artisan key:generate
php artisan migrate --seed
php artisan storage:link
herd link discipline-api      # serves http://discipline-api.test
#   or: php artisan serve     (http://127.0.0.1:8000)
```

**3. Frontend:**
```bash
cd frontend
npm install
npm run dev                   # http://localhost:5173 (proxies /api → backend)
```

> The Vite dev proxy forwards `/api/*` to the backend, so no CORS setup is needed in dev. If you use `php artisan serve` instead of Herd, update the proxy target in `frontend/vite.config.js`.

## Background jobs

The scheduler powers recurring-task generation (00:05 daily) and reminder sweeps (every 5 min). In production add one cron entry:
```
* * * * * cd /path/to/backend && php artisan schedule:run >> /dev/null 2>&1
```
Run a queue worker for queued notifications/reports:
```bash
php artisan queue:work
```

## Running with Docker

```bash
docker compose up -d --build
docker compose exec app php artisan key:generate
docker compose exec app php artisan migrate --seed
docker compose exec app php artisan storage:link
```
The SPA is served at **http://localhost:8080** (it proxies `/api` to the backend). The compose file runs MySQL, Redis, php-fpm, nginx, a **queue worker** and a **scheduler**.

## Testing

```bash
cd backend
php artisan test          # feature suite runs on in-memory SQLite
```

## Security & performance

- Sanctum token auth, owner policies, Spatie role-gated manager routes
- Global API rate limiting (120 req/min/user) + tighter limits on auth endpoints
- CORS restricted to the configured `FRONTEND_URL`
- Eager-loaded relations, indexed columns, cached category lookups
- Form Request validation on every write; consistent JSON error responses

## API

All endpoints are under `/api/v1` and (except auth/health) require a Sanctum bearer token. Health check: `GET /api/v1/health`.
