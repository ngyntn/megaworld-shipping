"use client";
import "./opening-screen.css";
import { useOpeningScreen } from "../hooks/use-opening-screen";
import { OrbitGlobe } from "./orbit-globe";

/** Full-screen spinner shown once, right after signing in. */
export function OpeningScreen() {
  const phase = useOpeningScreen();
  if (phase === "done") return null;
  return (
    <div role="status" className={`opening-screen${phase === "leaving" ? " is-leaving" : ""}`}>
      <div className="opening-globe"><OrbitGlobe /></div>
      <div>
        <h1>Mega World Shipping</h1>
        <p>Đang mở hệ thống báo giá…</p>
      </div>
    </div>
  );
}
