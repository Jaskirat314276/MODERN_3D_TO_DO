"use client";

import { useEffect, useState } from "react";

const Svg = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {children}
  </svg>
);

const sections = [
  {
    title: "Add a task",
    body: (
      <>
        Type in the input and hit <kbd>Enter</kbd> or click <b>Add</b>. The button bursts a cloud of bubbles and the list ripples top-to-bottom when a new task lands.
      </>
    ),
  },
  {
    title: "Pick when it's due",
    body: (
      <>
        Use the quick chips: <b>Tonight</b>, <b>Tomorrow</b>, <b>Weekend</b>, <b>Next week</b>, or <b>Custom</b> for a precise date and time. Picking <b>Custom</b> opens a datetime picker right inline.
      </>
    ),
  },
  {
    title: "Set priority",
    body: (
      <>
        Choose <b>Low</b>, <b>Medium</b>, or <b>High</b> from the priority field. High shows up red on the task so it grabs your eye.
      </>
    ),
  },
  {
    title: "Mark done",
    body: (
      <>
        The <b>circle on the right</b> of each task is the done toggle. Click it to complete the task — it goes green with a strikethrough.
      </>
    ),
  },
  {
    title: "Change a task's time later",
    body: (
      <>
        Click the <b>time chip</b> on a task (or the dashed <b>+ time</b> if it has none) to open an inline editor. Pick a new preset, custom time, clear it, or hit Done.
      </>
    ),
  },
  {
    title: "Select tasks in bulk",
    body: (
      <>
        The <b>square checkbox on the left</b> of a task selects it. Pick one or many — a violet action bar appears under the list with collective options.
      </>
    ),
  },
  {
    title: "Send to Google Calendar",
    body: (
      <>
        Per-task: click the small calendar icon to open Google Calendar with that event prefilled.
        <br />
        Bulk: select a few tasks, click <b>Add to Calendar</b> in the bulk bar — Orbit downloads a single <code>.ics</code> file. Open it (Mac will offer Calendar.app) or import via Google Calendar → Settings → Import & Export.
      </>
    ),
  },
  {
    title: "Delete a task",
    body: (
      <>
        Click the <b>trash icon</b> — it morphs into a red <b>Delete?</b> pill. Click again within 3 seconds to confirm. The row shakes nervously, then fades; the rest of the list ripples in reverse.
        <br />
        For multiple tasks: select them, then use <b>Delete</b> in the bulk bar (also two-step).
      </>
    ),
  },
  {
    title: "Reminders",
    body: (
      <>
        If a task has a due time and the app tab is open, you get an in-app toast (and a system notification if you've granted permission). For real <b>closed-app</b> reminders, send the task to your phone via the Calendar icon — your phone will alert you on time.
      </>
    ),
  },
  {
    title: "Theme",
    body: (
      <>
        The <b>toggle in the top-left</b> flips between dark and light. Dark is the default. Your choice is saved on this device.
      </>
    ),
  },
  {
    title: "Filter and clear",
    body: (
      <>
        Switch the list view with <b>All</b> / <b>Active</b> / <b>Done</b>. <b>Clear completed</b> removes everything you've already finished.
      </>
    ),
  },
];

export default function Guide() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        className="guide-fab"
        onClick={() => setOpen(true)}
        aria-label="Open guide"
        title="How to use Orbit"
      >
        <Svg>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9a2.5 2.5 0 1 1 4.4 1.6c-.7.8-1.9 1.2-1.9 2.4" />
          <path d="M12 17h.01" />
        </Svg>
      </button>

      <div className={"guide-scrim" + (open ? " open" : "")} onClick={() => setOpen(false)} />
      <aside
        className={"guide-drawer" + (open ? " open" : "")}
        role="dialog"
        aria-modal="true"
        aria-label="Orbit guide"
      >
        <header className="guide-header">
          <div>
            <div className="guide-kicker">Orbit · guide</div>
            <h2>How to use it</h2>
          </div>
          <button className="guide-close" onClick={() => setOpen(false)} aria-label="Close guide">
            <Svg><path d="M18 6 6 18M6 6l12 12" /></Svg>
          </button>
        </header>
        <div className="guide-body">
          {sections.map((s, i) => (
            <section className="guide-sec" key={s.title}>
              <span className="guide-num">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            </section>
          ))}
          <p className="guide-foot">Built with care · <b>Orbit</b></p>
        </div>
      </aside>
    </>
  );
}
