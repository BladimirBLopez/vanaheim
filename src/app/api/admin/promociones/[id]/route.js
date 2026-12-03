import {
  actualizarPromocion,
  cambiarEstadoPromocion,
} from "@/lib/queries";

import { promocionSchema } from "@/lib/schemas";
import { exigirAdmin } from "@/lib/session";
import { z } from "zod";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function idValido(id) {
  return /^\d+$/.test(String(id)) && Number(id) > 0;
}

export async function PUT(req, { params }) {
  const no = await exigirAdmin();
  if (no) return no;

  const { id } = await params;

  if (!idValido(id)) {
    return Response.json(
      { error: "Identificador inválido." },
      { status: 400 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const resultado = promocionSchema.safeParse(body);

  if (!resultado.success) {
    return Response.json(
      { error: resultado.error.issues[0].message },
      { status: 400 }
    );
  }

  try {
    const promocion = await actualizarPromocion(
      Number(id),
      resultado.data
    );

    if (!promocion) {
      return Response.json(
        { error: "Promoción no encontrada." },
        { status: 404 }
      );
    }

    return Response.json({ ok: true, promocion });
  } catch (error) {
    console.error("Error al actualizar promoción:", error);

    return Response.json(
      { error: "No se pudo actualizar la promoción." },
      { status: 500 }
    );
  }
}

export async function PATCH(req, { params }) {
  const no = await exigirAdmin();
  if (no) return no;

  const { id } = await params;

  if (!idValido(id)) {
    return Response.json(
      { error: "Identificador inválido." },
      { status: 400 }
    );
  }

  const resultado = z.object({
    is_active: z.boolean(),
  }).safeParse(await req.json().catch(() => ({})));

  if (!resultado.success) {
    return Response.json(
      { error: "Estado de promoción inválido." },
      { status: 400 }
    );
  }

  try {
    const ok = await cambiarEstadoPromocion(
      Number(id),
      resultado.data.is_active
    );

    if (!ok) {
      return Response.json(
        { error: "Promoción no encontrada." },
        { status: 404 }
      );
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("Error al cambiar promoción:", error);

    return Response.json(
      { error: "No se pudo cambiar el estado." },
      { status: 500 }
    );
  }
}
