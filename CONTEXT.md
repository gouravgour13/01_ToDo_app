# Project Context — `01_ToDo_app`

> **Purpose:** Give this file to a new AI chat session so it can immediately understand all design decisions, architecture, current progress, and next steps without re-explaining anything.

## 1. User Goal & Design Decisions (from `/grill-me` interview)
- **Workspace Path:** `c:\Users\goura\Projects\01_ToDo_app`
- **App Type:** Web app with a **Node.js + Express** backend and a vanilla **HTML/CSS/JS** browser UI.
- **Authentication:** **Firebase Auth** in the browser supporting **Google (Gmail) Sign-In** (`signInWithPopup`) and **Email/Password** (Sign In + Create Account).
- **Backend & Storage Architecture:**
  - Browser authenticates with Firebase Auth and sends `Authorization: Bearer <idToken>` on every API request.
  - Express backend verifies tokens using `firebase-admin` (`src/middleware/auth.js`) and reads/writes per-user tasks in **Cloud Firestore** at `users/{uid}/tasks` (`src/store/firestoreTodoStore.js`).
- **Credentials Approach:** `.env.example` + `GET /api/config` placeholders so the user can plug in their Firebase Web config and `serviceAccountKey.json` later.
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
├── package.json                    # Scripts: start, dev, test; deps: express, dotenv, firebase-admin
├── .env.example                    # Template for PORT, Firebase Admin, and Firebase Web config
├── .gitignore                      # Ignores node_modules/, .env, serviceAccountKey.json
├── README.md                       # Setup & Firebase configuration guide
├── CONTEXT.md                      # This handoff context file
├── src/
│   ├── server.js                   # Loads dotenv, initializes Firebase Admin, starts Express server
│   ├── app.js                      # createApp(options) factory with injectable auth/store for testing
│   ├── config/
│   │   └── firebaseAdmin.js        # Initializes firebase-admin from serviceAccountKey.json or env vars
│   ├── middleware/
│   │   └── auth.js                 # Verifies Bearer Firebase ID token and sets req.user = { uid, email }
│   ├── routes/
│   │   └── todos.js                # GET/POST /api/todos, PATCH/DELETE /api/todos/:id
│   ├── store/
│   │   └── firestoreTodoStore.js   # Firestore CRUD scoped to users/{uid}/tasks
│   └── utils/
│       └── todoUtils.js            # validateTitle, parseDeadline, isOverdue, sortTodos
├── public/
│   ├── index.html                  # Auth view + Todo workspace UI
│   ├── styles.css                  # Responsive styles including .overdue and .completed states
│   └── app.js                      # Firebase Web SDK v10 (CDN ESM), auth flows, API calls, filters, inline edit
└── tests/
    └── todo.test.js                # node:test suite for todoUtils and Express API (using in-memory mock store)
```

## 3. Current Status (Where We Stopped)
- **Completed:**
  - Full backend, frontend, unit/API test suite, `README.md`, and `CONTEXT.md` have been written.
- **Not Yet Executed:**
  - `node` and `npm` were **not installed / not in PATH** in the build environment, so `npm install` and `npm test` have **not** been run yet.
  - Firebase credentials (`.env` and `serviceAccountKey.json`) have not been added yet (awaiting user's Firebase project keys).

## 4. Recommended Next Steps for a New Chat
1. Ensure **Node.js 18+** is installed and available in PATH (`node -v`).
2. Run `npm install` and `npm test` inside `c:\Users\goura\Projects\01_ToDo_app` to verify all tests pass.
3. Follow `README.md` to create `.env` and `serviceAccountKey.json` with Firebase credentials.
4. Run `npm start` and test Google Sign-In, Email/Password sign-up/sign-in, adding/editing/completing/deleting tasks, and deadline overdue highlighting in `http://localhost:3000`.
5. Potential future enhancements if desired: task priorities/tags, recurring deadlines, deadline reminder notifications, or Firestore security rules file.
