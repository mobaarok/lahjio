# Lahjio

Learn the Saudi Arabic people really speak in Riyadh and Jeddah, explained in Bangla.

Lahjio is a web app for Bangla-speaking expats in Saudi Arabia. Learners study
words and phrases in short lessons, practise with flashcards, quizzes and real
conversations, hear every word, and keep a daily streak.

**Live site:** https://lahjio.com

## Features

- Courses with lessons that unlock in order, laid out as a learning path
- Words library with search and topic filters
- Flashcards with spaced repetition, quizzes, and real conversations
- Dashboard with streak, XP and daily goal, plus a progress page
- Email and Google login
- Interface in Bangla, English, Hindi and Urdu (right to left)
- Can be added to a phone's home screen (PWA)
- Admin area (`/admin`) to manage content, import content packs, and see analytics, users and feedback

## Tech stack

- [React 19](https://react.dev) and [Vite 8](https://vite.dev), plain JavaScript
- [Tailwind CSS 4](https://tailwindcss.com)
- [React Router 7](https://reactrouter.com) (`HashRouter`)
- [Firebase](https://firebase.google.com): Authentication and Cloud Firestore
- Hosted on GitHub Pages

## Getting started

### Requirements

- Node.js 20 or newer and npm
- A Firebase project with Authentication (email/password and Google) and Firestore turned on

### Install

```bash
git clone https://github.com/mobaarok/lahjio.git
cd lahjio
npm install
```

### Environment variables

Create a `.env` file in the project root with your Firebase web app settings:

```bash
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=   # optional, turns on Google Analytics
```

### Run

```bash
npm run dev
```

The app opens at http://localhost:5173 and uses the Firebase project in `.env`.

### Local emulators (optional)

To test without touching real data, run the Firebase emulators with sample data:

```bash
npm run emulators          # keep this running
npm run seed:emulators     # sample content and test accounts
npm run dev:emulators      # the app on http://localhost:5180
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site into `dist/` |
| `npm run preview` | Serves the built site locally |
| `npm run lint` | Checks the code with ESLint |
| `npm run check:i18n` | Checks every text key exists in all four languages |
| `npm run deploy` | Builds and publishes the site to GitHub Pages |
| `npm run backup` / `npm run restore` | Backs up or restores a whole Firebase project |

## Project structure

```
src/
  pages/          one file per screen (pages/admin/ is the admin area)
  components/     shared interface pieces
  lib/            logic without interface (content, progress, quiz, admin)
  hooks/          React hooks (auth, progress, content, language)
  context/        providers behind the hooks
  i18n/           interface text in four languages
public/           static files, audio, blog and Learn pages
content-packs/    course and conversation content as JSON
scripts/          emulators, backup, content builders and checks
firestore.rules   Firestore security rules
```

## Deployment

`npm run deploy` builds the site and pushes `dist/` to the `gh-pages` branch,
which GitHub Pages serves at https://lahjio.com. Firestore security rules in
`firestore.rules` are published separately in the Firebase Console or with the
Firebase CLI.

## Contributing

Developer notes, the database structure and project conventions are in
[CLAUDE.md](CLAUDE.md).

## License

All rights reserved. No open-source license has been chosen yet.
