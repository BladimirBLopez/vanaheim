import {
  registrarMovimientoInventario,
  listarMovimientosInventario,
} from "@/lib/queries";

import {
  movimientoInventarioSchema,
} from "@/lib/schemas";

import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const TIPOS = [
  "initial",
  "purchase",
  "sale",
  "adjustment",
  "return",
  "damage",
  "other",
];

export async function GET(req) {
  const no = await exigirAdmin();
  if (no) return no;

  try {
    const params = new URL(req.url).searchParams;
    const tipo = params.get("tipo") || "";

    if (tipo && !TIPOS.includes(tipo)) {
      return Response.json(
        { error: "Tipo de movimiento inválido." },
        { status: 400 }
      );
    }

    const movimientos = await listarMovimientosInventario({
      limit: params.get("limit"),
      movement_type: tipo,
    });

    return Response.json({
      ok: true,
      movimientos,
    });
  } catch (error) {
    console.error("Error al consultar inventario:", error);

    return Response.json(
      { error: "No se pudo consultar el inventario." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const no = await exigirAdmin();
  if (no) return no;

  const body = await req.json().catch(() => ({}));
  const resultado = movimientoInventarioSchema.safeParse(body);

  if (!resultado.success) {
    return Response.json(
      { error: resultado.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const d = resultado.data;

    const negativo =
      d.movement_type === "damage" ||
      (
        d.movement_type === "adjustment" &&
        d.adjustment_direction === "decrease"
      );

    const movimiento = await registrarMovimientoInventario({
      ...d,
      quantity: negativo ? -d.quantity : d.quantity,
    });

    if (!movimiento) {
      return Response.json(
        {
          error: "Producto inexistente o existencias insuficientes.",
        },
        { status: 409 }
      );
    }

    return Response.json(
      { ok: true, movimiento },
      { status: 201 }
    );

  } catch (error) {
    console.error("Error al registrar movimiento:", error);

    return Response.json(
      { error: "No se pudo registrar el movimiento." },
      { status: 500 }
    );
  }
}
