# Task Management API 📝

Task Management API is a modern, full-stack task management application featuring a React frontend and a Node.js/Express backend. It provides robust user authentication, task CRUD operations, and an admin dashboard for user management. Designed for productivity, collaboration, and ease of use.

---

## ✨ Features
- **User Authentication:** Register, login, and JWT-based session management.
- **Task Management:** Create, update, delete, and list tasks.
- **Admin Dashboard:** View all users, manage user accounts (admin only).
- **Responsive UI:** Works seamlessly across mobile, tablet, and desktop.
- **Persistent Storage:** Tasks and users stored in a database (PostgreSQL or other).
- **Role-Based Access:** User and admin roles with protected routes.
- **Notifications:** Real-time feedback for actions (success/error messages).
- **Accessibility:** Keyboard navigation and ARIA support.
- **API-Driven:** All data and actions are handled via backend API endpoints.
- **Optimized Performance:** Fast loading and efficient state management.


## 🛠️ Tech Stack
- **Node.js & Express** — Backend API
- **React** — Frontend UI
- **Vite** — Frontend build tool
- **PostgreSQL** (or other DB) — Data storage
- **JWT** — Authentication
- **ESLint** — Code quality
- **Tailwind CSS** (optional) — Styling

---

## 📄 API Endpoints
### Auth
- `POST /api/auth/register` — Register a new user
- `POST /api/auth/login` — Log in and receive JWT
- `GET /api/auth/me` — Get current user info

### Tasks
- `GET /api/tasks` — List tasks
- `POST /api/tasks` — Create task
- `PUT /api/tasks/:id` — Update task
- `DELETE /api/tasks/:id` — Delete task

### Admin
- `GET /api/admin/users` — List all users (admin only)

---

## 📝 Additional Notes
- Configure backend DB and JWT secret in `backend/.env`.
- Admin login: Use credentials set in backend (e.g., `admin@admin.com` / `123`).
- For demo accounts, use: `demo@user.com` / `123`.
- All API calls are handled in `frontend/src/App.jsx`.
- Accessibility and performance are top priorities