# 01_ToDo_app

A simple, full-stack **Node.js + Express** Todo web application with **Firebase Authentication** (Google/Gmail Sign-In and Email/Password), **Cloud Firestore** persistence, and task deadline tracking.

## Features
- **Authentication:** Sign in with Google (Gmail) or Email & Password via Firebase Auth.
- **Add Tasks:** Create tasks with a title and an optional date & time deadline.
- **Complete & Edit:** Mark tasks as complete/incomplete and edit task titles or deadlines inline.
- **Delete Tasks:** Remove tasks permanently.
- **Deadline Tracking:** Incomplete tasks past their deadline are highlighted as **Overdue**, and tasks are automatically sorted (incomplete first, earliest deadline first, completed last).
- **Filter Views:** Filter by **All**, **Active**, **Completed**, and **Overdue** with live task counts.
- **Per-User Isolation:** Each user's tasks are stored under `users/{uid}/tasks` in Firestore and verified on the backend via Firebase ID tokens.

## Prerequisites
- **Node.js 18+** and **npm**
- A **Firebase** project (free Spark plan works)

## Firebase Setup Guide

1. **Create a Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/) and create a new project.
2. **Enable Authentication**
   - Open **Build -> Authentication -> Sign-in method**.
   - Enable **Email/Password**.
   - Enable **Google** (select a support email and save).
3. **Create a Firestore Database**
   - Open **Build -> Firestore Database -> Create database**.
   - Choose a location and start in **Production mode** (since the Node.js backend uses `firebase-admin`, client direct access can stay locked down).
4. **Get Web App Config (for the browser UI)**
   - Go to **Project Settings -> General -> Your apps -> Add app -> Web (`</>`)**.
   - Copy the `firebaseConfig` values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
5. **Get Service Account Credentials (for the Node.js backend)**
   - Go to **Project Settings -> Service accounts -> Generate new private key**.
   - Save the downloaded JSON file as `serviceAccountKey.json` in the `01_ToDo_app` root folder (already listed in `.gitignore`).
6. **Configure `.env`**
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Fill in the `FIREBASE_WEB_*` values from step 4 and confirm `FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json` (or use the inline `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` variables instead).

## Running the App

```bash
# Install dependencies
npm install

# Run unit & API tests (uses in-memory mocks, no Firebase keys required)
npm test

# Start the server
npm start
# or with auto-reload during development:
npm run dev
```

Open `http://localhost:3000` in your browser.

## API Endpoints

All `/api/todos` endpoints require `Authorization: Bearer <firebase-id-token>`.

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/config` | Returns public Firebase Web config & configuration status |
| `GET` | `/api/todos` | List all tasks for the signed-in user (sorted by deadline) |
| `POST` | `/api/todos` | Create a task (`{ title, deadline? }`) |
| `PATCH` | `/api/todos/:id` | Update `title`, `completed`, and/or `deadline` |
| `DELETE` | `/api/todos/:id` | Delete a task |
