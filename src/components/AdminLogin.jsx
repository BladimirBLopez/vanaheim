"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [ld, setLd] = useState(false);
  async function enviar(e) {
    e.preventDefault();
    setLd(true);
    setErr("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (r.ok) return location.reload();
    const j = await r.json().catch(() => ({}));
    setErr(j.error || "Error " + r.status);
    setLd(false);
  }
  return (
    <form onSubmit={enviar} className="max-w-sm mx-auto mt-24 space-y-3">
      <h1 className="text-xl font-bold">Admin Vanaheim</h1>
      <input
        type="password"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        placeholder="Clave"
        className="w-full rounded-lg bg-slate-900 border border-slate-700 px-3 py-2"
      />
      {err && <p className="text-sm text-red-400">{err}</p>}
      <button disabled={ld} className="w-full rounded-lg bg-sky-600 py-2 font-semibold disabled:opacity-50">
        {ld ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
