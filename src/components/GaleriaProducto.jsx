"use client";

import { useState } from "react";
import { FiPackage } from "react-icons/fi";

export default function GaleriaProducto({
  imagenes = [], nombre, oferta, descuento, agotado
}) {
  const [indice, setIndice] = useState(0);

  return (
    <div>
      <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white p-5">
        {imagenes[indice] ? (
          <img
            src={imagenes[indice]}
            alt={`${nombre} - imagen ${indice + 1}`}
            className="h-full w-full object-contain"
          />
        ) : (
          <FiPackage size={48} className="text-slate-300" />
        )}

        {oferta && (
          <span className="absolute left-3 top-3 rounded-md bg-red-600 px-3 py-1.5 text-xs font-bold text-white">
            -{descuento}%
          </span>
        )}

        {agotado && (
          <span className="absolute bottom-3 left-3 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-bold text-white">
            AGOTADO
          </span>
        )}
      </div>

      {imagenes.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
          {imagenes.map((url, i) => (
            <button
              type="button"
              key={`${url}-${i}`}
              aria-label={`Ver imagen ${i + 1}`}
              aria-pressed={indice === i}
              onClick={() => setIndice(i)}
              className={`h-20 w-20 shrink-0 rounded-xl border-2 bg-white p-2 ${
                indice === i ? "border-blue-600" : "border-slate-200"
              }`}
            >
              <img
                src={url}
                alt={`${nombre} ${i + 1}`}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
