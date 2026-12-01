import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "crypto";

const COOKIE = "vh_admin";
const key = () => new TextEncoder().encode(process.env.SESSION_SECRET || "");
const h = (s) => createHash("sha256").update(String(s ?? "")).digest();

export function passwordOk(pw) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real || !pw) return false;
  return timingSafeEqual(h(pw), h(real));
}

export async function crearSesion() {
  const token = await new SignJWT({ rol: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("7d")
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function haySesion() {
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return false;
  try {
    await jwtVerify(t, key());
    return true;
  } catch {
    return false;
  }
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function exigirAdmin() {
  if (await haySesion()) return null;
  return Response.json({ error: "No autorizado" }, { status: 401 });
}
