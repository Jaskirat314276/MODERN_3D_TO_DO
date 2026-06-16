# Orbit

A beautiful client-side todo app. Add tasks, set due times, mark done, multi-select to send to Google Calendar in bulk, dark/light mode, animated 2D backdrop.

No backend, no accounts, no tracking. Tasks live in your browser's `localStorage`.

## Stack

- **Next.js 14** (App Router) — static-friendly SPA
- **React 18** — client components only
- **Plain CSS** — no Tailwind / no UI library
- **Canvas 2D** — particle backdrop in `components/Backdrop.jsx`

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build

```bash
npm run build
npm start
```

## Deploy

Hosts well on Vercel, Netlify, Cloudflare Pages — anything that serves a Next.js app. HTTPS required (Notification API + `localStorage` work, but the PWA manifest needs HTTPS to be installable).

## Project structure

```
app/
  layout.jsx       root layout + theme bootstrap inline script + fonts
  page.jsx         renders Backdrop, Clock, ThemeToggle, Guide, TodoApp
  globals.css      all styles (single file)
  manifest.js      PWA manifest at /manifest.webmanifest
  not-found.jsx    branded 404
  error.jsx        branded runtime-error fallback
components/
  TodoApp.jsx      everything todo-related (state, list, composer, bulk bar)
  Backdrop.jsx     animated 2D scene: CSS blobs + aurora + canvas particles
  Clock.jsx        top-right live clock
  ThemeToggle.jsx  top-left dark/light toggle
  Guide.jsx        slide-in drawer with usage instructions
public/
  icon.svg         placeholder app icon
next.config.mjs    security headers (CSP, X-Frame-Options, Permissions-Policy)
ROADMAP.md         what's done, what's next
```

## Data

Tasks are stored under `localStorage["orbit.todos.v1"]`. Theme preference under `localStorage["orbit.theme"]`. To wipe: open DevTools → Application → Local Storage → delete the keys.

## License

Personal project — no license declared yet.
