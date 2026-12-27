# Todo App

A responsive, full-stack todo-list application built for the Warm Up Exercise Brief. Users can create an account, organize tasks into lists, and manage each task. The React frontend communicates with a REST API, and PostgreSQL stores users, lists, and tasks.

## Live Demo

- **Frontend:** https://todo-list-app-alpha.vercel.app
- **Backend API:** https://todowithpostgress.vercel.app

### Test Account (for Judges)

- **Email:** `demo@todoapp.com`
- **Password:** `DemoPass123!`

*(Pre-populated with at least one list containing a mix of open and completed items.)*

## Features

- Sign up and log in with an email address and password.
- Keep a session across page refreshes using a JWT stored in the browser.
- Create, select, rename, and delete lists (with confirmation).
- Add, edit, complete, and delete todo items.
- See the number of open items for each list.
- Keep lists and tasks private to their owner.
- Use the interface on desktop and mobile screens.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, JavaScript/JSX |
| Frontend tooling | Vite, `@vitejs/plugin-react` |
| Styling | Tailwind CSS 4, integrated through `@tailwindcss/vite` |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL, accessed through `pg` |
| Authentication | JSON Web Tokens (`jsonwebtoken`), password hashing with `bcryptjs` |
| Other backend packages | `cors`, `dotenv` |
| Linting | Oxlint |
| Hosting | Vercel (frontend & backend), Neon (PostgreSQL database) |

The frontend is a single-page application. `App.jsx` owns the authentication and application state, while the UI is organized into focused React components.

## Project structure

```text
.
├── backend/
│   ├── db.js                 # PostgreSQL connection pool
│   ├── index.js              # Express app, authentication, and API routes
│   ├── package.json          # Backend dependencies and start script
│   └── .env                  # Local backend settings; do not commit
└── frontend/
    ├── index.html            # Vite HTML entry point
    ├── vite.config.js        # React and Tailwind Vite plugins
    ├── package.json          # Frontend dependencies and scripts
    ├── public/               # Static public assets
    └── src/
        ├── main.jsx          # React application entry point
        ├── App.jsx           # App state, API requests, and page composition
        ├── index.css         # Tailwind import and global styles
        ├── components/
        │   ├── AuthScreen.jsx
        │   ├── AppHeader.jsx
        │   ├── ListsSidebar.jsx
        │   └── TodoPanel.jsx
        └── assets/           # Frontend assets
```

## Requirements

- Node.js and npm versions compatible with the versions of Vite and the backend packages in this project.
- A PostgreSQL database that the backend can reach.

## Setup

### 1. Create the database schema

The project does not currently include a migration or schema initialization script. Create the required tables in PostgreSQL before starting the app. This schema matches the columns and relationships used by the API:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

CREATE TABLE lists (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE todos (
  id SERIAL PRIMARY KEY,
  list_id INTEGER NOT NULL REFERENCES lists(id) ON DELETE CASCADE,
  description TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE
);
```

Deleting a user removes their lists, and deleting a list removes its todo items through the foreign-key cascade rules.

### 2. Configure the backend

Create `backend/.env` with your PostgreSQL connection string and a private JWT signing secret:

```env
PORT=5000
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/todo_app
JWT_SECRET=replace-with-a-long-random-secret
```

`PORT` is optional; the backend defaults to `5000`. `DATABASE_URL` and `JWT_SECRET` should be set. Keep real credentials out of source control.

Install dependencies and start the API:

```bash
cd backend
npm install
npm start
```

The API listens at `http://localhost:5000` by default.

### 3. Configure and start the frontend

The frontend defaults to `http://localhost:5000` for its API. To use a different backend URL, create `frontend/.env.local`:

```env
VITE_API_BASE=http://localhost:5000
```

Then install dependencies and run the development server:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Run the backend and frontend in separate terminals.

## Using the app

1. Sign up with an email address and password, or log in to an existing account.
2. Create a list from the “Your lists” section.
3. Select a list to open its todo panel.
4. Add an item, then use its checkbox to mark it complete.
5. Use **Edit** or **Delete** to manage an item. Use the list controls to rename or delete a list.
6. Log out from the header. On a later visit, the app checks the saved session with the API.

Deleting a list also deletes its tasks. The app asks for confirmation before deleting a list.

## API overview

Except for sign-up and log-in, API routes require an `Authorization: Bearer <token>` header. Requests and responses use JSON.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account; accepts `{ "email", "password" }` |
| `POST` | `/auth/login` | Log in; accepts `{ "email", "password" }` |
| `GET` | `/auth/me` | Get the current authenticated user |
| `GET` | `/lists` | Get the current user’s lists and open-item counts |
| `POST` | `/lists` | Create a list; accepts `{ "name" }` |
| `PUT` | `/lists/:id` | Rename a list; accepts `{ "name" }` |
| `DELETE` | `/lists/:id` | Delete a list and its tasks |
| `GET` | `/lists/:listId/todos` | Get tasks in a list |
| `POST` | `/lists/:listId/todos` | Create a task; accepts `{ "description" }` |
| `PUT` | `/todos/:id` | Update a task; accepts `{ "description", "completed" }` |
| `DELETE` | `/todos/:id` | Delete a task |

The API scopes list and task operations to the authenticated user. It hashes passwords before storage and signs JWTs that expire after seven days.

## Useful scripts

From `frontend/`:

```bash
npm run dev      # Start the Vite development server
npm run build    # Create a production frontend build
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```

From `backend/`:

```bash
npm start        # Start the Express API
```

There are currently no test scripts or database migration scripts defined in the package manifests.

## Configuration and deployment notes

- `VITE_API_BASE` is a frontend build-time setting. Set it to the deployed API’s base URL when building the frontend for another environment.
- The PostgreSQL pool in `backend/db.js` requests SSL and sets `rejectUnauthorized: false`. A database without SSL may require a local configuration adjustment. For production, use certificate validation appropriate to your database provider.
- The backend enables CORS with the default open configuration. For production, restrict allowed origins to the deployed frontend.
- Use a strong, private `JWT_SECRET`; do not reuse a sample value or commit it.
- Initialize the database tables before using the app. There is no automatic schema creation on backend startup.
