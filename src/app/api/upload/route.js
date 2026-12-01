import { v2 as cloudinary } from "cloudinary";
import { exigirAdmin } from "@/lib/session";

export const runtime = "nodejs";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req) {
  const no = await exigirAdmin();
  if (no) return no;
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!file || typeof file === "string")
    return Response.json({ error: "Falta el archivo" }, { status: 400 });
  if (file.size > 4 * 1024 * 1024)
    return Response.json({ error: "Máximo 4 MB por archivo" }, { status: 413 });
  try {
    const buf = Buffer.from(await file.arrayBuffer());
    const r = await new Promise((ok, fail) =>
      cloudinary.uploader
        .upload_stream({ folder: "vanaheim", resource_type: "auto" }, (e, x) => (e ? fail(e) : ok(x)))
        .end(buf)
    );
    return Response.json({ url: r.secure_url, tipo: r.resource_type });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
