# Orbit Roadmap

## Shipped (current state)

### Core features
- Add / edit / mark-done / delete tasks
- Quick due-date chips: Tonight, Tomorrow, Weekend, Next week, Custom
- Priority (None / Low / Medium / High) — High shows red
- Click the time chip on a task to change its time later
- Two-step delete confirm ("Delete?" pill, auto-cancels after 3s)
- Multi-select via left checkbox → bulk action bar appears
  - Bulk Add to Calendar (downloads a single `.ics` with all selected events)
  - Bulk Delete (two-step confirm)
- Mark-done checkbox on the right (circular, green when done)
- Filter All / Active / Done, Clear Completed
- In-app reminder toasts + browser Notification (when tab open)
- Google Calendar handoff per task (calendar icon) as the closed-app reminder backup

### Visuals
- Animated 2D backdrop: drifting CSS blobs, rotating aurora gradients, canvas particle field that reacts to the mouse
- Subtle grid overlay
- Animated multicolor border on the panel
- Shimmering gradient title
- Add-button "charge" animation + bubble burst from behind the button + ripple cascade through the list
- Delete shake-and-fade animation + reverse list ripple
- Frosted glass panel, soft drop shadows
- Light + dark themes; dark default; OS-prefers-dark on first load; toggle in top-left; persists in localStorage

### Help
- Slide-in side drawer (`?` button bottom-right) with full usage guide

### Launch-readiness (done this pass)
- `next.config.mjs` security headers: CSP (with SHA-256 hash for the inline theme bootstrap), X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, HSTS, `poweredByHeader: false`
- `.ics` builder hardened against CRLF line injection
- `localStorage` data validated on load (shape filter, type coercion, title length cap)
- `window.open` uses `noopener,noreferrer`
- Add-input title capped at 500 chars
- `:focus-visible` ring for keyboard users
- `viewport-fit=cover` + `env(safe-area-inset-*)` padding for iPhone notches and home bars
- `overflow-x: hidden` on html/body so nothing escapes horizontally
- Mobile breakpoints tightened (760 / 480 / 360) — no more layout collapse on phone
- PWA manifest at `/manifest.webmanifest` (installable to home screen)
- Branded `not-found.jsx` and `error.jsx`
- Removed unused 3D dependencies (`three`, `@react-three/*`) — ~500 KB shaved
- README updated to match current state
- Per-OS-scheme `themeColor` meta

---

## Before public web launch (small, mostly external)

| # | Task | Why | Effort |
|---|------|-----|--------|
| 1 | Replace `public/icon.svg` with real brand icon + generate `icon-192.png`, `icon-512.png` (maskable) and update `manifest.js` | Required for PWA install on Android; gives the app a real identity | 30 min with realfavicongenerator.net |
| 2 | Decide on Next.js version | Next 14.2.35 has known advisories. Most don't affect a static client-only SPA (no Image Optimizer, no Middleware, no API routes, no i18n), but a Next 15.x bump removes them entirely. Likely safe upgrade; verify dev server still boots after `npm install next@15 react@19 react-dom@19`. | 1–2 hr including smoke test |
| 3 | Deploy on Vercel | Free, auto-HTTPS, CDN, perfect for Next.js. `vercel` CLI or import from GitHub. | 10 min |
| 4 | Point a domain | Buy from any registrar (Cloudflare / Namecheap), add as a custom domain in Vercel | 30 min |
| 5 | Final Lighthouse pass | Aim for ≥ 95 Performance / Accessibility / Best Practices / SEO / PWA. Common wins: alt text, color contrast on dark theme, preload critical fonts | 1 hr |
| 6 | Smoke test on real iPhone + Android in Safari/Chrome | Catches things desktop responsive mode misses (Safari's quirks, real backdrop performance) | 30 min |

---

## After web launch — Play Store

| # | Task | Notes |
|---|------|-------|
| 1 | Set up `.well-known/assetlinks.json` on the domain | Proves you own the domain to Google. Generate with Bubblewrap; serve from `public/.well-known/`. |
| 2 | Wrap with **Bubblewrap** (TWA) | `npx @bubblewrap/cli init --manifest=https://your-domain/manifest.webmanifest`. Generates a `.aab` Android bundle. |
| 3 | Google Play Console account | $25 one-time. Create a "private testing" track first. |
| 4 | Upload `.aab` + listing assets | Screenshots at multiple sizes, feature graphic 1024×500, privacy policy URL (required!). |
| 5 | Internal testing → closed testing → production | Google requires 14-day testing with ≥ 12 testers before you can promote a new app. Start the clock early. |

Privacy policy: since Orbit stores everything locally with no analytics, this is genuinely simple — but you still need a hosted policy page. Easy to add as `app/privacy/page.jsx`.

---

## After web launch — App Store

| # | Task | Notes |
|---|------|-------|
| 1 | Mac with Xcode installed | App Store builds *require* Xcode. No way around it. |
| 2 | Apple Developer Program | $99 / year. |
| 3 | Wrap with **Capacitor** | `npm i @capacitor/core @capacitor/ios && npx cap init && npx cap add ios`. Builds an Xcode project that hosts a webview pointed at your app. |
| 4 | Add at least one native feature to pass review | Apple rejects "just a website" apps. Easiest wins: `@capacitor/local-notifications` (real iOS notifications, even with the app closed), `@capacitor/haptics`, `@capacitor/share`. |
| 5 | App Store Connect listing | Screenshots for iPhone 6.7" / 6.5" / 5.5" (required), description, keywords, privacy nutrition label |
| 6 | Submit for review | Usually 1–3 days. Apple is strict — expect at least one rejection. |

---

## Product-direction backlog (when you want to grow)

### True closed-app reminders
The current reminders only fire when the tab is open; the Calendar handoff is the dependable backup. To get real "ping me at 6pm even if Orbit isn't open":

- **Path A — Web Push** (works everywhere as a PWA, including the TWA wrap for Android):
  - Service worker
  - VAPID keys
  - Tiny backend (Cloudflare Worker is enough) that stores subscriptions and schedules push deliveries
  - Per-user identity becomes useful → need at least an opaque device ID, eventually full sign-in
- **Path B — Capacitor local notifications** on iOS (when wrapped):
  - Schedule on-device, fires offline. No server needed. iOS-only.
- **Path C — Google Calendar API integration** (replaces the `.ics` download):
  - OAuth 2.0 "Sign in with Google"
  - Events created directly in the user's primary calendar
  - Removes the manual import step

### Multi-device sync
- Auth (Sign in with Google / Apple)
- Backend: Supabase, Firebase, or a tiny Postgres + tRPC stack
- Conflict resolution: last-write-wins is fine for v1; CRDTs later if needed

### Service worker / offline
- Cache the app shell so it loads with no network
- Required anyway for Web Push (above)
- Bumps PWA install promptability and Lighthouse PWA score

### Analytics + crash reporting
- **Plausible** or **Umami** for privacy-friendly product analytics
- **Sentry** for error tracking
- Both have CSP implications — update `connect-src` and `script-src` in `next.config.mjs` when added

### Polish ideas previously discussed
- Match the composer's priority field to the same chip style as the due-date row (currently still a native `<select>`)
- A passing comet trail every few seconds across the backdrop
- More meditative motion on the particles
- Auto-open Google Calendar on add (currently it's a separate icon click)
- Snooze on the in-app reminder toast

### Bigger feature ideas
- **Lists / projects** (group tasks, e.g. "Work", "Home")
- **Recurring tasks** ("every Monday")
- **Subtasks**
- **Tags / search**
- **Import / export JSON** for backups before sync exists
- **Sharing**: send a single task to someone via short URL
- **Widget**: home-screen widget on iOS/Android once wrapped (Capacitor + WidgetKit / App Widgets)

---

## Won't-do (intentionally)

- **No ads, ever**
- **No analytics that fingerprints users**
- **No social features** that would require a real user database before there's product-market fit
- **No AI features** unless they genuinely speed up adding tasks (e.g. natural-language parse: "remind me to call mom tomorrow at 6")

---

## How to read this doc

- "Before public web launch" → must / should be done before you tell people about Orbit
- "After web launch — Play / App Store" → only if you actually want to be in the stores; web is enough for most use
- "Product-direction backlog" → discretionary, in roughly the order they'd unlock the most value
