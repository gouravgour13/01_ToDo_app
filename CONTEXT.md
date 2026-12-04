# Project Context — `01_ToDo_app`

> **Purpose:** Give this file to a new AI chat session so it can immediately understand all design decisions, architecture, current progress, and next steps without re-explaining anything.

## 1. User Goal & Design Decisions
- **Workspace Path:** `c:\Users\goura\Projects\01_ToDo_app`
- **Framework & Language:** **Next.js 14 (App Router)** in **JavaScript (`.js` / `.jsx`)** with plain CSS (`src/app/globals.css`), converted from the initial Express + vanilla JS prototype.
- **Authentication:** **Firebase Auth** (`firebase` npm package) in `AuthContext.jsx` supporting **Google Sign-In** (`signInWithPopup`) and **Email/Password** (Sign In + Create Account).
- **Backend & Storage Architecture:**
  - Next.js API Route Handlers (`src/app/api/...`) verify `Authorization: Bearer <idToken>` using `firebase-admin` (`src/lib/authServer.js`).
  - Per-user tasks are stored in **Cloud Firestore** at `users/{uid}/tasks` (`src/store/firestoreTodoStore.js`).
- **Credentials:** `.env` (already populated with user's `todo-app-2bc80` Web SDK config) + `serviceAccountKey.json` (already placed in project root).
- **Task & Deadline Features:**
  - Add task with title (required, max 200 chars) and optional date & time deadline (`datetime-local` in UI, ISO-8601 in API/Firestore).
  - Mark tasks complete/incomplete.
  - Inline edit task title and deadline.
  - Delete tasks.
  - Highlight **Overdue** incomplete tasks and sort tasks: incomplete first -> earliest deadline first -> tasks without deadlines -> newest `createdAt`.
  - Filter tabs with live counts: **All**, **Active**, **Completed**, **Overdue**.

## 2. File Structure
```
01_ToDo_app/
├── package.json                    # Next.js 14, React 18, firebase, firebase-admin
├── next.config.mjs                 # Next.js config
├── jsconfig.json                   # `@/*` -> `./src/*` path alias
├── .env / .env.example             # PORT + Firebase Admin & Web config
├── serviceAccountKey.json          # Firebase Admin service account (gitignored)
├── README.md                       # Setup & run guide
├── CONTEXT.md                      # This handoff context file
├── src/
│   ├── app/
│   │   ├── globals.css             # Plain CSS styles (responsive, .overdue, .completed)
│   │   ├── layout.jsx              # Root layout wrapping app in AuthProvider
│   │   ├── page.jsx                # Renders TodoApp
│   │   └── api/
│   │       ├── health/route.js     # GET /api/health
│   │       ├── config/route.js     # GET /api/config
│   │       └── todos/
│   │           ├── route.js        # GET, POST /api/todos
│   │           └── [id]/route.js   # PATCH, DELETE /api/todos/:id
│   ├── components/
│   │   ├── AuthCard.jsx            # Google & Email/Password auth UI
│   │   ├── TodoApp.jsx             # Main client container & API integration
│   │   ├── TodoFilters.jsx         # All/Active/Completed/Overdue filter pills
│   │   ├── TodoForm.jsx            # Add task + optional deadline form
│   │   └── TodoItem.jsx            # Task row with complete, inline edit, delete
│   ├── context/
│   │   └── AuthContext.jsx         # Firebase Auth provider & hooks
│   ├── config/
│   │   └── firebaseAdmin.js        # Initializes firebase-admin
│   ├── lib/
│   │   ├── authServer.js           # Bearer token verification helper
│   │   └── todoHandlers.js         # Route handler business logic
│   ├── store/
│   │   └── firestoreTodoStore.js   # Firestore CRUD scoped to users/{uid}/tasks
│   └── utils/
│       └── todoUtils.js            # validateTitle, parseDeadline, isOverdue, sortTodos
└── tests/
    └── todo.test.js                # node:test unit suite for todoUtils
```

## 3. Current Status
- Converted from Express + vanilla JS to Next.js App Router + React.
- `.env` and `serviceAccountKey.json` are configured in `01_ToDo_app`.
- Unit tests (`tests/todo.test.js`) pass.
