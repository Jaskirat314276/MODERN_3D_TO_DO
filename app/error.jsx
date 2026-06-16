"use client";

export default function Error({ reset }) {
  return (
    <main className="stage">
      <div className="panel" style={{ textAlign: "center" }}>
        <div className="kicker">Orbit · error</div>
        <h1>
          Something <span className="glow">drifted</span>
        </h1>
        <p style={{ color: "var(--ink-soft)", marginTop: 10 }}>
          An unexpected error happened. Your tasks are safe on this device.
        </p>
        <button
          onClick={() => reset()}
          style={{
            marginTop: 18,
            color: "#fff",
            fontFamily: "inherit",
            fontWeight: 600,
            fontSize: 14,
            padding: "10px 18px",
            borderRadius: 9,
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(135deg, #4f7cff, #8c5af0)",
          }}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
