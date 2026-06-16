"use client";

import dynamic from "next/dynamic";
import TodoApp from "@/components/TodoApp";
import Clock from "@/components/Clock";
import ThemeToggle from "@/components/ThemeToggle";
import Guide from "@/components/Guide";

const Backdrop = dynamic(() => import("@/components/Backdrop"), { ssr: false });

export default function Home() {
  return (
    <>
      <Backdrop />
      <ThemeToggle />
      <Clock />
      <Guide />
      <main className="stage">
        <TodoApp />
      </main>
    </>
  );
}
