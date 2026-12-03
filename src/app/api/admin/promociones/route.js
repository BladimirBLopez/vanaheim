import {
  listarPromociones,
  crearPromocion,
} from "@/lib/queries";

import { promocionSchema } from "@/lib/schemas";
import { exigirAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const no = await exigirAdmin();
  if (no) return no;

  try {
    const promociones = await listarPromociones();

    return Response.json({
      ok: true,
      promociones,
    });
  } catch (error) {
    console.error("Error al listar promociones:", error);

    return Response.json(
      { error: "No se pudieron consultar las promociones." },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const no = await exigirAdmin();
  if (no) return no;

  const body = await req.json().catch(() => ({}));
  const resultado = promocionSchema.safeParse(body);

  if (!resultado.success) {
    return Response.json(
      { error: resultado.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const promocion = await crearPromocion(resultado.data);

    return Response.json(
      { ok: true, promocion },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al crear promoción:", error);

    return Response.json(
      { error: "No se pudo crear la promoción." },
      { status: 500 }
    );
  }
}
