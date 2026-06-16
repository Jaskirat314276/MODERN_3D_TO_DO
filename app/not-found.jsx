import Link from "next/link";

export const metadata = { title: "Not found · Orbit" };

export default function NotFound() {
  return (
    <main className="stage">
      <div className="panel" style={{ textAlign: "center" }}>
        <div className="kicker">Orbit · 404</div>
        <h1>
          Off the <span className="glow">orbit</span>
        </h1>
        <p style={{ color: "var(--ink-soft)", marginTop: 10 }}>
          That page doesn't exist here.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginTop: 18,
            color: "#fff",
            fontWeight: 600,
            fontSize: 14,
            padding: "10px 18px",
            borderRadius: 9,
            background: "linear-gradient(135deg, #4f7cff, #8c5af0)",
            textDecoration: "none",
          }}
        >
          Back to your list
        </Link>
      </div>
    </main>
  );
}
