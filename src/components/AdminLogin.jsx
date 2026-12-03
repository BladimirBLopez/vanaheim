"use client";
import { useState } from "react";
import { FiEye, FiEyeOff, FiLock } from "react-icons/fi";

export default function AdminLogin() {
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [ld, setLd] = useState(false);
  const [ver, setVer] = useState(false);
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
    <div className="mx-auto mt-12 w-full max-w-sm px-4 sm:mt-24">
      <form
        onSubmit={enviar}
        className="space-y-5 rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#0A1B33] p-6 shadow-2xl shadow-black/40"
      >
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#087BFF] shadow-lg shadow-blue-500/30">
            <FiLock className="h-6 w-6 text-white" />
          </div>
          <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-cyan-400">Vanaheim Tech</p>
          <h1 className="mt-1 text-2xl font-black text-white">Panel de administración</h1>
          <p className="mt-1 text-xs text-slate-400">Ingresa tu clave para continuar.</p>
        </div>
        <div className="relative">
          <input
            type={ver ? "text" : "password"}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            placeholder="Clave"
            autoComplete="current-password"
            className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-3 pr-11 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/30"
          />
          <button
            type="button"
            aria-label="Mostrar u ocultar clave"
            onClick={() => setVer(!ver)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
          >
            {ver ? <FiEyeOff className="h-4 w-4" /> : <FiEye className="h-4 w-4" />}
          </button>
        </div>
        {err && (
          <p className="rounded-xl border border-red-800 bg-red-950/40 p-3 text-sm text-red-300">{err}</p>
        )}
        <button
          disabled={ld}
          className="w-full rounded-xl bg-[#087BFF] py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-blue-500 disabled:opacity-50"
        >
          {ld ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}
