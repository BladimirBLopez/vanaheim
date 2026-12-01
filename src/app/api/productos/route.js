import { listarProductos, crearProducto } from "@/lib/queries";
import { productoSchema } from "@/lib/schemas";
import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
const fallo = (e) => Response.json({ error: e.message }, { status: 500 });

export async function GET(req) {
  try {
    const f = Object.fromEntries(new URL(req.url).searchParams);
    return Response.json(await listarProductos(f));
  } catch (e) {
    return fallo(e);
  }
}

export async function POST(req) {
  const no = await exigirAdmin();
  if (no) return no;
  const r = productoSchema.safeParse(await req.json().catch(() => ({})));
  if (!r.success) return Response.json({ error: r.error.issues[0].message }, { status: 400 });
  try {
    return Response.json(await crearProducto(r.data), { status: 201 });
  } catch (e) {
    return fallo(e);
  }
}
