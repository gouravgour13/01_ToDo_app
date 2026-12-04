# 01_ToDo_app

A full-stack **Next.js (App Router)** React Todo application with **Firebase Authentication** (Google/Gmail Sign-In and Email/Password), **Cloud Firestore** persistence, and task deadline tracking.

## Features
- **Authentication:** Sign in with Google (Gmail) or Email & Password via Firebase Auth (`AuthContext` + `AuthCard`).
- **Add Tasks:** Create tasks with a title and an optional date & time deadline.
- **Complete & Edit:** Mark tasks as complete/incomplete and edit task titles or deadlines inline.
- **Delete Tasks:** Remove tasks permanently.
- **Deadline Tracking:** Incomplete tasks past their deadline are highlighted as **Overdue**, and tasks are automatically sorted (incomplete first, earliest deadline first, completed last).
- **Filter Views:** Filter by **All**, **Active**, **Completed**, and **Overdue** with live task counts.
- **Per-User Isolation:** Each user's tasks are stored under `users/{uid}/tasks` in Firestore and verified in Next.js API Route Handlers via `firebase-admin`.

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
   - Choose a location and start in **Production mode** (the Next.js API routes use `firebase-admin`).
4. **Get Web App Config (for the React UI)**
   - Go to **Project Settings -> General -> Your apps -> Add app -> Web (`</>`)**.
   - Copy the `firebaseConfig` values (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`).
5. **Get Service Account Credentials (for the Next.js API routes)**
   - Go to **Project Settings -> Service accounts -> Generate new private key**.
   - Save the downloaded JSON file as `serviceAccountKey.json` in the `01_ToDo_app` root folder (already listed in `.gitignore`).
6. **Configure `.env`**
   - Copy `.env.example` to `.env` and fill in `FIREBASE_WEB_*` and `FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json`.

## Running the App

```powershell
# Install dependencies
npm.cmd install

# Run unit tests
npm.cmd test

# Start development server
npm.cmd run dev

# Build and run production server
npm.cmd run build
npm.cmd start
```

Open `http://localhost:3000` in your browser.

## API Route Handlers

All `/api/todos` endpoints require `Authorization: Bearer <firebase-id-token>`.

| Method | Path | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `GET` | `/api/config` | Returns public Firebase Web config & configuration status |
| `GET` | `/api/todos` | List all tasks for the signed-in user (sorted by deadline) |
| `POST` | `/api/todos` | Create a task (`{ title, deadline? }`) |
| `PATCH` | `/api/todos/:id` | Update `title`, `completed`, and/or `deadline` |
| `DELETE` | `/api/todos/:id` | Delete a task |
