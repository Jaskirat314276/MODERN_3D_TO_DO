"use client";

import { useEffect, useRef, useState, useCallback } from "react";


const STORE_KEY = "orbit.todos.v1";
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* ---------- date helpers ---------- */
function fmtDue(ts) {
  const d = new Date(ts);
  const now = new Date();
  const sameDay = d.toDateString() === now.toDateString();
  const tom = new Date(now);
  tom.setDate(now.getDate() + 1);
  const isTom = d.toDateString() === tom.toDateString();
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  if (sameDay) return "Today · " + time;
  if (isTom) return "Tomorrow · " + time;
  return d.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + time;
}
function dueState(t) {
  if (!t.due || t.done) return "";
  const diff = t.due - Date.now();
  if (diff < 0) return "overdue";
  if (diff < 1000 * 60 * 60 * 12) return "due-soon";
  return "";
}
/* Convert a ms timestamp to the local "YYYY-MM-DDTHH:MM" string that
   <input type="datetime-local"> expects (its value is local-zone, not ISO). */
function toLocalInput(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, "0");
  return (
    d.getFullYear() +
    "-" + pad(d.getMonth() + 1) +
    "-" + pad(d.getDate()) +
    "T" + pad(d.getHours()) +
    ":" + pad(d.getMinutes())
  );
}

/* Preset → ms timestamp. */
function presetTime(name) {
  const now = new Date();
  const d = new Date(now);
  if (name === "tonight") {
    d.setHours(21, 0, 0, 0);
    if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 1);
    return d.getTime();
  }
  if (name === "tomorrow") {
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return d.getTime();
  }
  if (name === "weekend") {
    const day = d.getDay();
    let add = (6 - day + 7) % 7;
    if (add === 0 && d.getHours() >= 10) add = 7;
    d.setDate(d.getDate() + add);
    d.setHours(10, 0, 0, 0);
    return d.getTime();
  }
  if (name === "nextweek") {
    const day = d.getDay();
    const add = (8 - day) % 7 || 7;
    d.setDate(d.getDate() + add);
    d.setHours(9, 0, 0, 0);
    return d.getTime();
  }
  return null;
}

function gcalStamp(d) {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}
function gcalUrl(t) {
  const start = t.due ? new Date(t.due) : new Date(Date.now() + 3600000);
  const end = new Date(start.getTime() + 30 * 60000);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: t.title,
    dates: gcalStamp(start) + "/" + gcalStamp(end),
    details: "Reminder from your Orbit todo list.",
  });
  return "https://calendar.google.com/calendar/render?" + params.toString();
}

function icsEscape(s) {
  return String(s)
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/[,;]/g, (m) => "\\" + m);
}
function buildIcs(tasks) {
  const now = new Date();
  const stamp = gcalStamp(now);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Orbit//Todo//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const t of tasks) {
    const start = t.due ? new Date(t.due) : new Date(Date.now() + 3600000);
    const end = new Date(start.getTime() + 30 * 60000);
    lines.push(
      "BEGIN:VEVENT",
      "UID:" + t.id + "@orbit",
      "DTSTAMP:" + stamp,
      "DTSTART:" + gcalStamp(start),
      "DTEND:" + gcalStamp(end),
      "SUMMARY:" + icsEscape(t.title),
      "DESCRIPTION:Reminder from your Orbit todo list.",
      "END:VEVENT"
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}
function downloadIcs(tasks) {
  const blob = new Blob([buildIcs(tasks)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "orbit-tasks.ics";
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(url);
    a.remove();
  }, 0);
}

/* ---------- icons ---------- */
const I = {
  plus: <path d="M12 5v14M5 12h14" />,
  cal: <path d="M3 4h18v18H3zM16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" />,
  trash: <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
  prio: <><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><path d="M4 22v-7" /></>,
  check: <path d="M20 6 9 17l-5-5" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
};
const Svg = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    {children}
  </svg>
);

export default function TodoApp() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [title, setTitle] = useState("");
  const [due, setDue] = useState(null); // ms timestamp or null
  const [preset, setPreset] = useState(null); // 'tonight' | 'tomorrow' | 'weekend' | 'nextweek' | 'custom' | null
  const [showCustom, setShowCustom] = useState(false);
  const [prio, setPrio] = useState("none");
  const [toasts, setToasts] = useState([]);
  const [notifState, setNotifState] = useState("unsupported");
  const [hydrated, setHydrated] = useState(false);

  /* ---- load once ---- */
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          const clean = parsed
            .filter((t) => t && typeof t === "object" && typeof t.title === "string")
            .map((t) => ({
              id: typeof t.id === "string" ? t.id : uid(),
              title: t.title.slice(0, 500),
              done: !!t.done,
              due: typeof t.due === "number" && isFinite(t.due) ? t.due : null,
              prio: ["none", "low", "medium", "high"].includes(t.prio) ? t.prio : "none",
              notified: !!t.notified,
              created: typeof t.created === "number" ? t.created : Date.now(),
            }));
          setTodos(clean);
        }
      }
    } catch (e) {
      /* ignore */
    }
    if ("Notification" in window) setNotifState(Notification.permission);
    setHydrated(true);
  }, []);

  /* ---- persist ---- */
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(todos));
    } catch (e) {
      /* ignore */
    }
  }, [todos, hydrated]);

  /* ---- toast helper ---- */
  const pushToast = useCallback((titleText, sub) => {
    const id = uid();
    setToasts((ts) => [...ts, { id, title: titleText, sub }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 6000);
  }, []);

  /* ---- reminder loop ---- */
  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      let fired = false;
      setTodos((prev) =>
        prev.map((t) => {
          if (t.due && !t.done && !t.notified && now >= t.due) {
            fired = true;
            if ("Notification" in window && Notification.permission === "granted") {
              try {
                new Notification("⏰ " + t.title, { body: "This task is now due.", tag: t.id });
              } catch (e) {}
            }
            pushToast(t.title, "This task is now due.");
            return { ...t, notified: true };
          }
          return t;
        })
      );
      return fired;
    };
    const interval = setInterval(tick, 30000);
    tick();
    return () => clearInterval(interval);
  }, [pushToast]);

  const ensurePermission = useCallback(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((p) => setNotifState(p));
    }
  }, []);

  /* ---- actions ---- */
  const add = () => {
    const text = title.trim().slice(0, 500);
    if (!text) return;
    setCharging(true);
    fireBurst();
    setPulseKey((k) => k + 1);
    setTimeout(() => setCharging(false), 380);
    setPulsing(true);
    setTimeout(() => setPulsing(false), 900);
    setTodos((prev) => [
      { id: uid(), title: text, done: false, due, prio, notified: false, created: Date.now() },
      ...prev,
    ]);
    setTitle("");
    setDue(null);
    setPreset(null);
    setShowCustom(false);
    setPrio("none");
    if (due) ensurePermission();
  };

  const pickPreset = (name) => {
    setDue(presetTime(name));
    setPreset(name);
    setShowCustom(false);
  };
  const pickCustom = (val) => {
    setDue(val ? new Date(val).getTime() : null);
    setPreset(val ? "custom" : null);
  };
  const clearDue = () => {
    setDue(null);
    setPreset(null);
    setShowCustom(false);
  };

  const toggle = (id) => {
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nowDone = !t.done;
        if (nowDone && typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("orbit-task-complete"));
        }
        return { ...t, done: nowDone, notified: nowDone ? true : t.notified };
      })
    );
  };

  const [editingDueId, setEditingDueId] = useState(null);
  const [selected, setSelected] = useState(() => new Set());
  const [bulkDelConfirm, setBulkDelConfirm] = useState(false);
  const bulkDelTimer = useRef(null);

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
    setBulkDelConfirm(false);
  };
  const clearSelection = () => {
    setSelected(new Set());
    setBulkDelConfirm(false);
  };
  const bulkToCalendar = () => {
    const picks = todos.filter((t) => selected.has(t.id));
    if (!picks.length) return;
    downloadIcs(picks);
    pushToast(
      "Calendar file downloaded",
      picks.length + " task" + (picks.length === 1 ? "" : "s") + " · open the .ics or import to Google Calendar"
    );
    clearSelection();
  };
  const bulkRemove = () => {
    if (!bulkDelConfirm) {
      setBulkDelConfirm(true);
      clearTimeout(bulkDelTimer.current);
      bulkDelTimer.current = setTimeout(() => setBulkDelConfirm(false), 3000);
      return;
    }
    clearTimeout(bulkDelTimer.current);
    setBulkDelConfirm(false);
    const ids = Array.from(selected);
    setRemoving((r) => {
      const n = { ...r };
      ids.forEach((id) => (n[id] = true));
      return n;
    });
    setPulsingDelete(true);
    setTimeout(() => setPulsingDelete(false), 1100);
    setTimeout(() => {
      setTodos((prev) => prev.filter((t) => !selected.has(t.id)));
      setRemoving((r) => {
        const n = { ...r };
        ids.forEach((id) => delete n[id]);
        return n;
      });
      setSelected(new Set());
    }, 1400);
  };
  const [bursts, setBursts] = useState([]);
  const [pulseKey, setPulseKey] = useState(0);
  const [pulsing, setPulsing] = useState(false);
  const [charging, setCharging] = useState(false);
  const addBtnRef = useRef(null);

  const fireBurst = useCallback((opts = {}) => {
    const {
      origin,
      count = 32,
      distMin = 110,
      distMax = 280,
      sizeMin = 8,
      sizeMax = 28,
      durMin = 1700,
      durMax = 2600,
      delayMax = 180,
      palette = ["#4f7cff", "#8c5af0", "#e8556d", "#ffb86b", "#2ea66c", "#ffd166"],
      yLift = 40,
      kind = "add",
      lifeMs = 3000,
    } = opts;
    let x, y;
    if (origin) {
      x = origin.x;
      y = origin.y;
    } else {
      const btn = addBtnRef.current;
      if (!btn) return;
      const r = btn.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const bubbles = Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = distMin + Math.random() * (distMax - distMin);
      return {
        id: i,
        dx: Math.cos(angle) * dist,
        dy: Math.sin(angle) * dist - yLift,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        color: palette[Math.floor(Math.random() * palette.length)],
        delay: Math.random() * delayMax,
        dur: durMin + Math.random() * (durMax - durMin),
      };
    });
    const id = uid();
    setBursts((b) => [...b, { id, x, y, bubbles, kind }]);
    setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), lifeMs);
  }, []);

  const updateDue = (id, ts) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, due: ts, notified: ts ? false : t.notified } : t))
    );
    if (ts) ensurePermission();
  };

  const [removing, setRemoving] = useState({});
  const [confirmingId, setConfirmingId] = useState(null);
  const [pulsingDelete, setPulsingDelete] = useState(false);
  const confirmTimer = useRef(null);

  const askRemove = (id) => {
    if (confirmingId === id) {
      clearTimeout(confirmTimer.current);
      setConfirmingId(null);
      setRemoving((r) => ({ ...r, [id]: true }));
      setPulsingDelete(true);
      setTimeout(() => setPulsingDelete(false), 1100);
      setTimeout(() => {
        setTodos((prev) => prev.filter((t) => t.id !== id));
        setRemoving((r) => {
          const n = { ...r };
          delete n[id];
          return n;
        });
      }, 1400);
      return;
    }
    setConfirmingId(id);
    clearTimeout(confirmTimer.current);
    confirmTimer.current = setTimeout(() => setConfirmingId(null), 3000);
  };

  const clearDone = () => setTodos((prev) => prev.filter((t) => !t.done));

  /* ---- derived ---- */
  const visible = todos.filter((t) =>
    filter === "all" ? true : filter === "active" ? !t.done : t.done
  );
  const remaining = todos.filter((t) => !t.done).length;

  return (
    <div className="panel">
      <header>
        <div className="kicker">Orbit · your list</div>
        <h1>
          Things to <span className="glow">do</span>
        </h1>
        <div className="subline">
          <span className="count-pill">{remaining}</span>
          <span>{remaining === 1 ? "task in orbit" : "tasks in orbit"}</span>
        </div>
      </header>

      <div className="composer">
        <div className="composer-top">
          <input
            type="text"
            placeholder="What needs doing?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && add()}
            autoComplete="off"
          />
          <button
            ref={addBtnRef}
            className={"add-btn" + (charging ? " charging" : "")}
            onClick={add}
          >
            <Svg strokeWidth="2.6">{I.plus}</Svg>
            Add
          </button>
        </div>
        <div className="quick-due">
          {[
            ["tonight", "Tonight"],
            ["tomorrow", "Tomorrow"],
            ["weekend", "Weekend"],
            ["nextweek", "Next week"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={"qd-chip" + (preset === key ? " active" : "")}
              onClick={() => pickPreset(key)}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            className={"qd-chip qd-custom-btn" + (showCustom || preset === "custom" ? " active" : "")}
            onClick={() => setShowCustom((s) => !s)}
          >
            <Svg>{I.cal}</Svg> Custom
          </button>
          {(showCustom || preset === "custom") && (
            <div className="qd-custom">
              <input
                type="datetime-local"
                value={toLocalInput(due)}
                onChange={(e) => pickCustom(e.target.value)}
              />
            </div>
          )}
          <label className="meta-field qd-priority">
            <Svg>{I.prio}</Svg>
            <select value={prio} onChange={(e) => setPrio(e.target.value)}>
              <option value="none">No priority</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </label>
        </div>
        {due && (
          <div className="qd-hint">
            Reminds at <b>{fmtDue(due)}</b>
            <button type="button" className="qd-clear" onClick={clearDue} aria-label="Clear due time">×</button>
          </div>
        )}
      </div>

      {notifState === "default" && (
        <div className="notif-bar">
          <Svg>{I.bell}</Svg>
          <span>Turn on alerts to get pinged in-app when a task is due.</span>
          <button onClick={ensurePermission}>Enable alerts</button>
        </div>
      )}

      <div className="toolbar">
        <div className="filters">
          {["all", "active", "done"].map((f) => (
            <button
              key={f}
              className={"filter" + (filter === f ? " active" : "")}
              onClick={() => setFilter(f)}
            >
              {f[0].toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
        <button className="clear-done" onClick={clearDone}>
          Clear completed
        </button>
      </div>

      <ul
        className={
          "list" +
          (pulsing ? " pulsing" : "") +
          (pulsingDelete ? " pulsing-del" : "")
        }
        data-pulse={pulseKey}
        style={{ "--n": visible.length }}
      >
        {visible.length === 0 ? (
          <div className="empty">
            <span className="mark">✦</span>
            <p>
              {filter === "done"
                ? "Nothing completed yet."
                : filter === "active"
                ? "No active tasks — beautifully empty."
                : "Your orbit is clear. Add something above."}
            </p>
          </div>
        ) : (
          visible.map((t, i) => {
            const ds = dueState(t);
            return (
              <li
                key={t.id}
                data-task-id={t.id}
                className={
                  "task" +
                  (t.done ? " done" : "") +
                  (removing[t.id] ? " removing" : "") +
                  (selected.has(t.id) ? " picked" : "")
                }
                style={{ "--i": i }}
              >
                <div
                  className="select-check"
                  role="checkbox"
                  aria-checked={selected.has(t.id)}
                  aria-label="Select task for bulk actions"
                  tabIndex={0}
                  onClick={() => toggleSelect(t.id)}
                  onKeyDown={(e) =>
                    (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggleSelect(t.id))
                  }
                >
                  <Svg>{I.check}</Svg>
                </div>

                <div className="t-body">
                  <div className="t-title">{t.title}</div>
                  <div className="chips">
                    {t.due ? (
                      <button
                        type="button"
                        className={"chip chip-btn " + ds}
                        onClick={() => setEditingDueId(editingDueId === t.id ? null : t.id)}
                        title="Change time"
                      >
                        <Svg>{I.clock}</Svg>
                        {ds === "overdue" ? "Overdue · " + fmtDue(t.due) : fmtDue(t.due)}
                      </button>
                    ) : (
                      !t.done && (
                        <button
                          type="button"
                          className="chip chip-btn add-time"
                          onClick={() => setEditingDueId(editingDueId === t.id ? null : t.id)}
                        >
                          <Svg>{I.clock}</Svg>+ time
                        </button>
                      )
                    )}
                    {t.prio && t.prio !== "none" && (
                      <span className={"chip prio-" + t.prio}>
                        <span className="dot" />
                        {t.prio[0].toUpperCase() + t.prio.slice(1)}
                      </span>
                    )}
                  </div>
                  {editingDueId === t.id && (
                    <div className="due-editor">
                      {[
                        ["tonight", "Tonight"],
                        ["tomorrow", "Tomorrow"],
                        ["weekend", "Weekend"],
                        ["nextweek", "Next week"],
                      ].map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          className="qd-chip"
                          onClick={() => updateDue(t.id, presetTime(key))}
                        >
                          {label}
                        </button>
                      ))}
                      <div className="qd-custom">
                        <input
                          type="datetime-local"
                          value={toLocalInput(t.due)}
                          onChange={(e) =>
                            updateDue(t.id, e.target.value ? new Date(e.target.value).getTime() : null)
                          }
                        />
                      </div>
                      {t.due && (
                        <button
                          type="button"
                          className="qd-chip qd-chip-danger"
                          onClick={() => updateDue(t.id, null)}
                        >
                          Clear
                        </button>
                      )}
                      <button
                        type="button"
                        className="qd-chip"
                        onClick={() => setEditingDueId(null)}
                      >
                        Done
                      </button>
                    </div>
                  )}
                </div>

                <div className="actions">
                  <button
                    className="icon-btn cal"
                    title="Add reminder to Google Calendar"
                    onClick={() => window.open(gcalUrl(t), "_blank", "noopener,noreferrer")}
                  >
                    <Svg>{I.cal}</Svg>
                  </button>
                  {confirmingId === t.id ? (
                    <button
                      className="confirm-del"
                      onClick={() => askRemove(t.id)}
                      title="Tap again to delete"
                    >
                      <Svg>{I.trash}</Svg>
                      Delete?
                    </button>
                  ) : (
                    <button
                      className="icon-btn del"
                      title="Delete"
                      onClick={() => askRemove(t.id)}
                    >
                      <Svg>{I.trash}</Svg>
                    </button>
                  )}
                  <div
                    className="done-check"
                    role="checkbox"
                    aria-checked={t.done}
                    aria-label={t.done ? "Mark not done" : "Mark done"}
                    tabIndex={0}
                    onClick={() => toggle(t.id)}
                    onKeyDown={(e) =>
                      (e.key === " " || e.key === "Enter") && (e.preventDefault(), toggle(t.id))
                    }
                    title={t.done ? "Mark not done" : "Mark done"}
                  >
                    <Svg>{I.check}</Svg>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>

      <div className="foot">
        Saved on this device · the <b>calendar icon</b> sends a real reminder to your phone via Google Calendar.
      </div>

      {selected.size > 0 && (
        <div className="bulk-bar">
          <button className="bulk-clear" onClick={clearSelection} aria-label="Clear selection">
            <Svg>{I.x}</Svg>
          </button>
          <span className="bulk-count">
            <b>{selected.size}</b> selected
          </span>
          <button className="bulk-btn bulk-cal" onClick={bulkToCalendar}>
            <Svg>{I.cal}</Svg>
            Add to Calendar
          </button>
          <button
            className={"bulk-btn bulk-del" + (bulkDelConfirm ? " confirming" : "")}
            onClick={bulkRemove}
          >
            <Svg>{I.trash}</Svg>
            {bulkDelConfirm ? "Tap again to delete" : "Delete"}
          </button>
        </div>
      )}

      <div className="burst-layer" aria-hidden="true">
        {bursts.map((b) => (
          <div
            key={b.id}
            className={"burst burst-" + (b.kind || "add")}
            style={{ left: b.x, top: b.y }}
          >
            {b.bubbles.map((bb) => (
              <span
                key={bb.id}
                className="bubble"
                style={{
                  "--dx": bb.dx + "px",
                  "--dy": bb.dy + "px",
                  "--bs": bb.size + "px",
                  "--bc": bb.color,
                  "--dl": bb.delay + "ms",
                  "--du": bb.dur + "ms",
                }}
              />
            ))}
            <span className="burst-ring" />
            <span className="burst-ring delay" />
          </div>
        ))}
      </div>

      <div className="toast-zone">
        {toasts.map((t) => (
          <div className="toast" key={t.id}>
            <Svg>{I.bell}</Svg>
            <div>
              <b>{t.title}</b>
              <small>{t.sub}</small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
