import { registrarVenta, listarVentas } from "@/lib/queries";
import { ventaSchema } from "@/lib/schemas";
import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";


export async function GET() {
  const no = await exigirAdmin();
  if (no) return no;

  try {
    const ventas = await listarVentas(50);
    return Response.json({ ok: true, ventas });
  } catch (error) {
    console.error("Error al consultar ventas:", error);
    return Response.json(
      { error: "No se pudo consultar el historial de ventas." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const no = await exigirAdmin();
  if (no) return no;

  const body = await req.json().catch(() => ({}));
  const resultado = ventaSchema.safeParse(body);

  if (!resultado.success) {
    return Response.json(
      { error: resultado.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const venta = await registrarVenta(resultado.data);

    if (!venta) {
      return Response.json(
        {
          error: "Stock insuficiente o producto inexistente. Actualiza los datos e inténtalo nuevamente.",
        },
        { status: 409 }
      );
    }

    return Response.json(
      { ok: true, venta },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error al registrar venta:", error);

    return Response.json(
      { error: "No se pudo registrar la venta." },
      { status: 500 }
    );
  }
}
