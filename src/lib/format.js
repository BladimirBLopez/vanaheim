export const MONEDA = "Bs";
export const precio = (n) =>
  n == null || n === "" ? "" : `${MONEDA} ${Number(n).toLocaleString("es-BO")}`;
export const fotos = (img) =>
  (Array.isArray(img) ? img : String(img || "").split(","))
    .map((s) => String(s).trim())
    .filter(Boolean);
export const pantalla = (i) => (i == null || i === "" ? "" : `${Number(i)}"`);
export const waLink = (txt) => {
  const n = String(process.env.NEXT_PUBLIC_WA || "").replace(/\D/g, "");
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(txt)}` : "#";
};
export function specsLista(s) {
  if (!s) return [];
  if (typeof s === "string") {
    try { s = JSON.parse(s); }
    catch { return s.split("\n").filter(Boolean).map((l) => ["", l]); }
  }
  if (Array.isArray(s))
    return s.map((x) => (typeof x === "string" ? ["", x] : [x.label || x.k || "", x.value || x.v || ""]));
  return Object.entries(s);
}
