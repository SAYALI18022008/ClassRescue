# ClassRescue — college timetable rescue dashboard

React + Vite frontend and Express API. Registration, login, and each user's timetable data are stored in JSON files on the server. MongoDB and third-party AI API keys are not required.

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run install:all
```

Create `server/.env` from `server/.env.example`. Set a private `JWT_SECRET` before sharing or deploying. Then run:

```bash
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). The API health check is `http://localhost:5000/health`.

## File storage

The server automatically creates `server/data/`:
- `users.json` stores account records and bcrypt password hashes (never plaintext passwords).
- `user-<id>.json` stores that account's timetable, changes and notices separately.

Back up this folder to preserve demo accounts and data. Do not commit it to Git; it is ignored. This storage is for a local/persistent Node server demo, not serverless deployment. Vercel functions have ephemeral filesystems, so accounts/data can disappear between invocations. For Vercel production, use a persistent database or external storage.

## Features
- Animated, classroom-inspired campus landing and authentication screens.
- Registration and login with bcrypt password hashing and JWT sessions.
- Separate saved JSON data per user.
- Sample college timetable and clash-aware demo disruption handling.
- Activity feed, notices, undo/reset controls and responsive layout.

The included timetable and disruption rules are demonstration data, not a production scheduling engine.
