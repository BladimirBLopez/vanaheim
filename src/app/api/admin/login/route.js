import { crearSesion, cerrarSesion, passwordOk } from "@/lib/session";

export async function POST(req) {
  const { password } = await req.json().catch(() => ({}));
  if (!passwordOk(password)) {
    await new Promise((r) => setTimeout(r, 700));
    return Response.json({ error: "Clave incorrecta" }, { status: 401 });
  }
  await crearSesion();
  return Response.json({ ok: true });
}

export async function DELETE() {
  await cerrarSesion();
  return Response.json({ ok: true });
}
