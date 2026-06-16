<div align="center">

<img src="docs/hero.svg" alt="Orbit — a calm, 3D-inspired to-do app that lives entirely in your browser" width="100%" />

<br/>

# 🪐 Orbit

**A calm, 3D-inspired to-do app that lives entirely in your browser.**

Add tasks, set due times, mark them done, and send them to Google Calendar in bulk — with a soft animated backdrop and a dark/light theme. No backend. No accounts. No tracking.

<br/>

![Next.js](https://img.shields.io/badge/Next.js-14-000000?style=flat-square&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Plain CSS](https://img.shields.io/badge/CSS-no%20framework-4f7cff?style=flat-square&logo=css3&logoColor=white)
![No backend](https://img.shields.io/badge/backend-none-2ea66c?style=flat-square)
![Storage](https://img.shields.io/badge/storage-localStorage-8c5af0?style=flat-square)
![PWA](https://img.shields.io/badge/PWA-installable-e8556d?style=flat-square)

[**Roadmap**](ROADMAP.md) · [**Report a bug**](../../issues) · [**Deploy your own**](#-deploy)

</div>

---

## ✨ Features

| | |
|---|---|
| ✅ **Task management** | Add tasks, set due times, mark done — instant and keyboard-friendly |
| 📅 **Bulk to Calendar** | Multi-select tasks and push them to Google Calendar in one go |
| 🌗 **Dark / light mode** | One-tap theme toggle, remembered across visits |
| 🌌 **Living backdrop** | Soft CSS blobs, aurora, and a Canvas particle field — ambient, never noisy |
| 🔒 **Private by design** | Everything stays in your browser's `localStorage` — no server, no sign-in |
| 📲 **Installable (PWA)** | Add to home screen / desktop; works great on mobile |
| 🧭 **Built-in guide** | Slide-in drawer explains every gesture and shortcut |
| 🛡️ **Hardened headers** | CSP, `X-Frame-Options`, and `Permissions-Policy` out of the box |

---

## 🚀 Quick start

```bash
# 1. install
npm install

# 2. run the dev server
npm run dev
```

Then open **[http://localhost:3000](http://localhost:3000)** 🎉

### Production build

```bash
npm run build
npm start
```

---

## 🛠️ Tech stack

| Layer | Choice | Why |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | Static-friendly SPA, zero-config builds |
| **UI** | React 18 (client components) | Simple, no server state to manage |
| **Styling** | Plain CSS (single `globals.css`) | No Tailwind, no UI library — full control |
| **Graphics** | Canvas 2D | Lightweight particle backdrop |
| **Storage** | `localStorage` | Local-first, private, instant |

---

## 📂 Project structure

```text
app/
  layout.jsx       root layout · theme bootstrap · fonts
  page.jsx         composes Backdrop · Clock · ThemeToggle · Guide · TodoApp
  globals.css      all styles (single file)
  manifest.js      PWA manifest → /manifest.webmanifest
  not-found.jsx    branded 404
  error.jsx        branded runtime-error fallback
components/
  TodoApp.jsx      state, list, composer, bulk action bar
  Backdrop.jsx     animated scene: CSS blobs + aurora + canvas particles
  Clock.jsx        live clock (top-right)
  ThemeToggle.jsx  dark / light toggle (top-left)
  Guide.jsx        slide-in usage drawer
docs/
  hero.svg         the banner above
public/
  icon.svg         app icon
next.config.mjs    security headers (CSP, X-Frame-Options, Permissions-Policy)
ROADMAP.md         what's done · what's next
```

---

## 💾 Data & privacy

Orbit never leaves your browser.

| Key | Holds |
|---|---|
| `orbit.todos.v1` | your tasks |
| `orbit.theme` | dark / light preference |

To wipe everything: **DevTools → Application → Local Storage → delete the keys** (or just clear site data).

---

## 🌍 Deploy

Orbit is a standard Next.js app and hosts well on **Vercel**, **Netlify**, or **Cloudflare Pages**.

> **Note** — serve over **HTTPS**. The Notification API and PWA install prompt require a secure context.

---

## 🗺️ Roadmap

Curious what's next? See **[ROADMAP.md](ROADMAP.md)** for shipped features and what's planned.

---

## 📄 License

Personal project — no license declared yet.

<div align="center">
<br/>
<sub>Built with care · 🪐 Orbit</sub>
</div>
