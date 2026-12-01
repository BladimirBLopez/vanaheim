import { obtenerProducto, actualizarProducto, borrarProducto } from "@/lib/queries";
import { productoSchema } from "@/lib/schemas";
import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
const fallo = (e) => Response.json({ error: e.message }, { status: 500 });
const noExiste = () => Response.json({ error: "No existe" }, { status: 404 });

export async function GET(_, { params }) {
  const { id } = await params;
  try {
    const p = await obtenerProducto(id);
    return p ? Response.json(p) : noExiste();
  } catch (e) {
    return fallo(e);
  }
}

export async function PUT(req, { params }) {
  const no = await exigirAdmin();
  if (no) return no;
  const { id } = await params;
  const r = productoSchema.safeParse(await req.json().catch(() => ({})));
  if (!r.success) return Response.json({ error: r.error.issues[0].message }, { status: 400 });
  try {
    const p = await actualizarProducto(id, r.data);
    return p ? Response.json(p) : noExiste();
  } catch (e) {
    return fallo(e);
  }
}

export async function DELETE(_, { params }) {
  const no = await exigirAdmin();
  if (no) return no;
  const { id } = await params;
  try {
    return (await borrarProducto(id)) ? Response.json({ ok: true }) : noExiste();
  } catch (e) {
    return fallo(e);
  }
}
