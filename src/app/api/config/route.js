import { z } from "zod";
import { obtenerConfig, guardarConfig, CLAVES_CONFIG } from "@/lib/queries";
import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
const fallo = (e) => Response.json({ error: e.message }, { status: 500 });
const campo = z.preprocess((v) => (v == null ? "" : String(v).trim()), z.string().max(300, "Texto muy largo"));
const schema = z.object(Object.fromEntries(CLAVES_CONFIG.map((k) => [k, campo])));

export async function GET() {
  try {
    return Response.json(await obtenerConfig());
  } catch (e) {
    return fallo(e);
  }
}

export async function PUT(req) {
  const no = await exigirAdmin();
  if (no) return no;
  const r = schema.safeParse(await req.json().catch(() => ({})));
  if (!r.success) return Response.json({ error: r.error.issues[0].message }, { status: 400 });
  const d = { ...r.data, whatsapp: r.data.whatsapp.replace(/\D/g, "") };
  try {
    return Response.json(await guardarConfig(d));
  } catch (e) {
    return fallo(e);
  }
}
