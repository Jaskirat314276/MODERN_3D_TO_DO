"use client";

import { useEffect, useRef } from "react";

export default function Backdrop() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    let w = 0;
    let h = 0;
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * DPR;
      canvas.height = h * DPR;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const COUNT = Math.min(70, Math.floor((w * h) / 22000));
    const palette = [
      "rgba(79, 124, 255, OP)",
      "rgba(140, 90, 240, OP)",
      "rgba(232, 85, 109, OP)",
      "rgba(255, 184, 107, OP)",
      "rgba(46, 166, 108, OP)",
    ];
    const parts = Array.from({ length: COUNT }, () => {
      const c = palette[Math.floor(Math.random() * palette.length)];
      const op = (0.18 + Math.random() * 0.35).toFixed(2);
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -0.15 - Math.random() * 0.3,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: 0.002 + Math.random() * 0.004,
        color: c.replace("OP", op),
        glow: c.replace("OP", "0.45"),
      };
    });

    let raf = 0;
    let mouseX = w / 2;
    let mouseY = h / 2;
    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    window.addEventListener("mousemove", onMove);

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.sway += p.swaySpeed;
        const sx = Math.sin(p.sway) * 0.35;
        p.x += p.vx + sx;
        p.y += p.vy;

        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          const f = (1 - d2 / 16000) * 0.6;
          p.x += (dx / Math.sqrt(d2 + 1)) * f;
          p.y += (dy / Math.sqrt(d2 + 1)) * f;
        }

        if (p.y < -20) {
          p.y = h + 10;
          p.x = Math.random() * w;
        }
        if (p.x < -20) p.x = w + 10;
        if (p.x > w + 20) p.x = -10;

        ctx.beginPath();
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 14;
        ctx.shadowColor = p.glow;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return (
    <>
      <div className="backdrop">
        <div className="blob blob-a" />
        <div className="blob blob-b" />
        <div className="blob blob-c" />
        <div className="blob blob-d" />
        <div className="aurora aurora-1" />
        <div className="aurora aurora-2" />
        <div className="noise" />
      </div>
      <canvas ref={canvasRef} className="particles" />
    </>
  );
}
