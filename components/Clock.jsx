.
"use client";

import { useEffect, useState } from "react";

export default function Clock() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return null;

  const h24 = now.getHours();
  const h12 = ((h24 + 11) % 12) + 1;
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const ampm = h24 >= 12 ? "PM" : "AM";
  const dateStr = now.toLocaleDateString([], {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="clock" aria-label="current time">
      <div className="clock-row">
        <span className="live-dot" aria-hidden="true" />
        <div className="clock-time">
          <span>{String(h12).padStart(2, "0")}</span>
          <span className="sep">:</span>
          <span>{mm}</span>
          <span className="ss">{ss}</span>
          <span className="ampm">{ampm}</span>
        </div>
      </div>
      <div className="clock-date">{dateStr}</div>
    </div>
  );
}
