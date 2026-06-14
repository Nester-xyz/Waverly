import React from "react";
import { createRoot } from "react-dom/client";

function Welcome() {
  return (
    <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#070812", color: "#f8fafc", fontFamily: "system-ui, sans-serif", padding: 24 }}>
      <section style={{ maxWidth: 560, border: "1px solid rgba(255,255,255,.12)", borderRadius: 28, padding: 32, background: "linear-gradient(180deg,#111827,#0f172a)" }}>
        <p style={{ color: "#ffb86b", fontWeight: 800, letterSpacing: ".12em", textTransform: "uppercase" }}>Waverly 3.0</p>
        <h1 style={{ fontSize: 42, margin: "8px 0" }}>Your modern DeSo companion is ready.</h1>
        <p style={{ color: "#cbd5e1", lineHeight: 1.6 }}>Open the extension popup to view DeSo profiles, recent posts, detected links, and preferred-app shortcuts. Write actions are intentionally paused until a current DeSo Identity flow is connected.</p>
      </section>
    </main>
  );
}

const rootElement = document.getElementById("root");
if (rootElement) createRoot(rootElement).render(<Welcome />);
