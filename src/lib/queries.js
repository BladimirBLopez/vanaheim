import { sql } from "@/lib/db";

import {
  PRODUCTOS_CON_PRECIO,
  PROMOCION_VIGENTE_JOIN,
  PRECIO_EFECTIVO_SQL,
} from "@/lib/pricing";

export const UMBRAL_STOCK = 3;

export const CLAVES_CONFIG = [
  "whatsapp",
  "direccion",
  "facebook",
  "instagram",
  "tiktok",
];

export async function obtenerConfig() {
  const filas = await sql`SELECT clave, valor FROM config`;
  const c = Object.fromEntries(CLAVES_CONFIG.map((k) => [k, ""]));

  for (const f of filas) {
    if (f.clave in c) c[f.clave] = f.valor;
  }

  return c;
}

export async function guardarConfig(d) {
  for (const k of CLAVES_CONFIG) {
    await sql`
      INSERT INTO config (clave, valor)
      VALUES (${k}, ${d[k] ?? ""})
      ON CONFLICT (clave)
      DO UPDATE SET valor = EXCLUDED.valor
    `;
  }

  return obtenerConfig();
}

const ORDEN = {
  nuevos: "created_at DESC",
  precio_asc: "effective_price ASC",
  precio_desc: "effective_price DESC",
  vendidos: "sold DESC",
};

export async function listarProductos(f = {}) {
  const w = [];
  const p = [];

  const add = (cond, v) => {
    p.push(v);
    const n = p.length;
    w.push(cond.replaceAll("?", () => "$" + n));
  };

  if (f.categoria) add("category = ?", f.categoria);
  if (f.marca) add("brand = ?", f.marca);
  if (f.ram && !isNaN(f.ram)) add("ram = ?", Number(f.ram));
  if (f.cpu) add("cpu ILIKE ?", `%${f.cpu}%`);
  if (f.pulgadas && !isNaN(f.pulgadas)) {
    add("inches = ?", Number(f.pulgadas));
  }
  if (f.min && !isNaN(f.min)) {
    add("effective_price >= ?", Number(f.min));
  }
  if (f.max && !isNaN(f.max)) {
    add("effective_price <= ?", Number(f.max));
  }

  if (f.q) {
    add("(name ILIKE ? OR brand ILIKE ?)", `%${f.q}%`);
  }

  if (f.oferta) {
    w.push("discount_source IS NOT NULL");
  }

  const orden = ORDEN[f.orden] || ORDEN.nuevos;
  const where = w.length ? "WHERE " + w.join(" AND ") : "";

  return sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      ${where}
      ORDER BY ${orden}
      LIMIT 200
    `,
    p
  );
}

export async function obtenerProducto(id) {
  const r = await sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      WHERE id = $1
      LIMIT 1
    `,
    [id]
  );

  return r[0] || null;
}

export const productosPorIds = (ids) =>
  sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      WHERE id::text = ANY($1)
    `,
    [ids.map(String)]
  );

export async function opcionesFiltros() {
  const [m, r, i, x] = await Promise.all([
    sql`SELECT DISTINCT brand AS v FROM products WHERE brand IS NOT NULL ORDER BY 1`,
    sql`SELECT DISTINCT ram AS v FROM products WHERE ram IS NOT NULL ORDER BY ram`,
    sql`SELECT DISTINCT inches AS v FROM products WHERE inches IS NOT NULL ORDER BY inches`,
    sql`SELECT MIN(price) AS min, MAX(price) AS max FROM products`,
  ]);

  const lim = (a) => a.map((o) => o.v).filter((v) => v !== "");

  return {
    marcas: lim(m),
    rams: lim(r),
    pulgadas: lim(i).map(Number),
    min: x[0]?.min,
    max: x[0]?.max,
  };
}

export const ofertas = async (n = 8) => {
  const limite = Math.min(Math.max(Number(n) || 8, 1), 50);

  return sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      WHERE discount_source IS NOT NULL
        AND stock > 0
      ORDER BY discount_amount DESC, sold DESC
      LIMIT $1
    `,
    [limite]
  );
};

export const masVendidos = async (n = 8) => {
  const limite = Math.min(Math.max(Number(n) || 8, 1), 50);

  return sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      WHERE stock > 0
      ORDER BY sold DESC
      LIMIT $1
    `,
    [limite]
  );
};

export const accesoriosSugeridos = async (id, n = 4) => {
  const limite = Math.min(Math.max(Number(n) || 4, 1), 50);

  return sql.query(
    `
      SELECT *
      FROM (${PRODUCTOS_CON_PRECIO}) AS producto
      WHERE category = 'Accesorios'
        AND id::text <> $1
        AND stock > 0
      ORDER BY sold DESC
      LIMIT $2
    `,
    [String(id), limite]
  );
};

export const stockBajo = (u = UMBRAL_STOCK) =>
  sql`
    SELECT id, name, stock
    FROM products
    WHERE stock <= ${u}
    ORDER BY stock ASC, name
  `;


export async function crearProducto(d) {
  const filas = await sql.query(
    `
    WITH nuevo AS (
      INSERT INTO products (
        name, category, brand, ram, cpu, inches,
        price, old_price, stock, img, video, warranty, specs
      )
      VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13
      )
      RETURNING *
    ),
    movimiento AS (
      INSERT INTO inventory_movements (
        product_id, product_name, movement_type,
        quantity, previous_stock, new_stock, note
      )
      SELECT
        id, name, 'initial', stock, 0, stock,
        'Stock inicial registrado al crear el producto'
      FROM nuevo
      RETURNING id
    )
    SELECT * FROM nuevo
    `,
    [
      d.name, d.category, d.brand, d.ram, d.cpu,
      d.inches, d.price, d.old_price, d.stock,
      d.img, d.video, d.warranty, d.specs,
    ]
  );

  return filas[0] || null;
}

export async function actualizarProducto(id, d) {
  const filas = await sql.query(
    `
    WITH anterior AS MATERIALIZED (
      SELECT id, stock
      FROM products
      WHERE id = $1
      FOR UPDATE
    ),
    actualizado AS (
      UPDATE products p
      SET
        name = $2,
        category = $3,
        brand = $4,
        ram = $5,
        cpu = $6,
        inches = $7,
        price = $8,
        old_price = $9,
        stock = $10,
        img = $11,
        video = $12,
        warranty = $13,
        specs = $14
      FROM anterior a
      WHERE p.id = a.id
      RETURNING p.*
    ),
    movimiento AS (
      INSERT INTO inventory_movements (
        product_id, product_name, movement_type,
        quantity, previous_stock, new_stock, note
      )
      SELECT
        a.id,
        n.name,
        'adjustment',
        (n.stock - a.stock)::integer,
        a.stock,
        n.stock,
        CASE
          WHEN n.stock > a.stock
            THEN 'Aumento manual de stock desde administración'
          ELSE 'Disminución manual de stock desde administración'
        END
      FROM anterior a
      CROSS JOIN actualizado n
      WHERE n.stock <> a.stock
      RETURNING id
    )
    SELECT * FROM actualizado
    `,
    [
      Number(id), d.name, d.category, d.brand,
      d.ram, d.cpu, d.inches, d.price, d.old_price,
      d.stock, d.img, d.video, d.warranty, d.specs,
    ]
  );

  return filas[0] || null;
}

export async function borrarProducto(id) {
  const [, r] = await sql.transaction([
    sql`DELETE FROM reviews WHERE product_id = ${id}`,
    sql`DELETE FROM products WHERE id = ${id} RETURNING id`,
  ]);

  return r.length > 0;
}

// Registrar venta y actualizar inventario de forma atómica.
export async function registrarVenta(d) {
  const filas = await sql.query(
    `
    WITH entrada AS MATERIALIZED (
      SELECT
        product_id,
        SUM(quantity)::integer AS quantity
      FROM jsonb_to_recordset($1::jsonb)
        AS x(product_id integer, quantity integer)
      GROUP BY product_id
    ),

    productos_bloqueados AS MATERIALIZED (
      SELECT
        p.id,
        p.name,
        p.price,
        p.stock,
        p.sold,
        e.quantity,
        ${PRECIO_EFECTIVO_SQL} AS effective_price
      FROM products p
      INNER JOIN entrada e ON e.product_id = p.id
      ${PROMOCION_VIGENTE_JOIN}
      ORDER BY p.id
      FOR UPDATE OF p
    ),

    venta AS (
      INSERT INTO sales (
        customer_name,
        customer_phone,
        total,
        request_id
      )
      SELECT
        $2::text,
        $3::text,
        SUM(
          pb.effective_price::bigint *
          pb.quantity::bigint
        )::integer,
        $4::text
      FROM productos_bloqueados pb
      HAVING
        COUNT(*) = (SELECT COUNT(*) FROM entrada)
        AND COALESCE(
          BOOL_AND(pb.stock >= pb.quantity),
          FALSE
        )
      ON CONFLICT (request_id)
      WHERE request_id IS NOT NULL
      DO NOTHING
      RETURNING id, total, created_at
    ),

    actualizados AS (
      UPDATE products p
      SET
        stock = p.stock - pb.quantity,
        sold = COALESCE(p.sold, 0) + pb.quantity
      FROM productos_bloqueados pb
      CROSS JOIN venta v
      WHERE p.id = pb.id
      RETURNING p.id
    ),

    detalle AS (
      INSERT INTO sale_items (
        sale_id,
        product_id,
        product_name,
        quantity,
        unit_price,
        subtotal
      )
      SELECT
        v.id,
        a.id,
        pb.name,
        pb.quantity,
        pb.effective_price,
        (
          pb.quantity::bigint *
          pb.effective_price::bigint
        )::integer
      FROM actualizados a
      INNER JOIN productos_bloqueados pb ON pb.id = a.id
      CROSS JOIN venta v
      RETURNING sale_id
    ),

    movimientos AS (
      INSERT INTO inventory_movements (
        product_id,
        product_name,
        movement_type,
        quantity,
        previous_stock,
        new_stock,
        note,
        sale_id
      )
      SELECT
        a.id,
        pb.name,
        'sale',
        -pb.quantity,
        pb.stock,
        pb.stock - pb.quantity,
        'Venta confirmada #' || v.id::text,
        v.id
      FROM actualizados a
      INNER JOIN productos_bloqueados pb ON pb.id = a.id
      CROSS JOIN venta v
      RETURNING sale_id
    )

    SELECT
      v.id,
      v.total,
      v.created_at
    FROM venta v
    WHERE
      (SELECT COUNT(*) FROM detalle) =
      (SELECT COUNT(*) FROM entrada)
      AND
      (SELECT COUNT(*) FROM movimientos) =
      (SELECT COUNT(*) FROM entrada)
    `,
    [
      JSON.stringify(d.items),
      d.customer_name,
      d.customer_phone,
      d.request_id,
    ]
  );

  if (filas[0]) {
    return { ...filas[0], replayed: false };
  }

  // Si ya existe, recuperar la venta original.
  const existentes = await sql.query(
    `
      SELECT id, total, created_at
      FROM sales
      WHERE request_id = $1
      LIMIT 1
    `,
    [d.request_id]
  );

  return existentes[0]
    ? { ...existentes[0], replayed: true }
    : null;
}

// Historial de ventas confirmadas.
export async function listarVentas(limite = 50) {
  const cantidad = Math.min(
    Math.max(Number(limite) || 50, 1),
    100
  );

  return sql.query(
    `
      SELECT
        s.id,
        s.customer_name,
        s.customer_phone,
        s.total,
        s.created_at,
        COALESCE(
          json_agg(
            json_build_object(
              'product_id', si.product_id,
              'product_name', si.product_name,
              'quantity', si.quantity,
              'unit_price', si.unit_price,
              'subtotal', si.subtotal
            )
            ORDER BY si.id
          ) FILTER (WHERE si.id IS NOT NULL),
          '[]'::json
        ) AS items
      FROM sales s
      LEFT JOIN sale_items si ON si.sale_id = s.id
      GROUP BY s.id
      ORDER BY s.created_at DESC
      LIMIT $1
    `,
    [cantidad]
  );
}

// =====================================================
// GESTIÓN DE PROMOCIONES
// =====================================================

const SELECT_PROMOCIONES = `
  SELECT
    p.id,
    p.name,
    p.description,
    p.discount_type,
    p.discount_value,
    p.scope,
    p.starts_at,
    p.ends_at,
    p.is_active,
    p.priority,
    p.created_at,
    p.updated_at,

    to_char(
      p.starts_at AT TIME ZONE 'America/La_Paz',
      'YYYY-MM-DD"T"HH24:MI'
    ) AS starts_at_local,

    to_char(
      p.ends_at AT TIME ZONE 'America/La_Paz',
      'YYYY-MM-DD"T"HH24:MI'
    ) AS ends_at_local,

    CASE
      WHEN NOT p.is_active THEN 'inactiva'
      WHEN p.starts_at > NOW() THEN 'programada'
      WHEN p.ends_at <= NOW() THEN 'finalizada'
      ELSE 'vigente'
    END AS status,

    COALESCE(
      json_agg(
        json_build_object(
          'product_id', pt.product_id,
          'product_name', pr.name,
          'category', pt.category
        )
        ORDER BY pt.id
      ) FILTER (WHERE pt.id IS NOT NULL),
      '[]'::json
    ) AS targets

  FROM promotions p
  LEFT JOIN promotion_targets pt
    ON pt.promotion_id = p.id
  LEFT JOIN products pr
    ON pr.id = pt.product_id
`;

export async function listarPromociones() {
  return sql.query(
    `
      ${SELECT_PROMOCIONES}
      GROUP BY p.id
      ORDER BY p.priority DESC, p.created_at DESC
    `
  );
}

export async function obtenerPromocion(id) {
  const filas = await sql.query(
    `
      ${SELECT_PROMOCIONES}
      WHERE p.id = $1
      GROUP BY p.id
      LIMIT 1
    `,
    [id]
  );

  return filas[0] || null;
}

export async function crearPromocion(d) {
  const filas = await sql.query(
    `
      WITH nueva AS (
        INSERT INTO promotions (
          name,
          description,
          discount_type,
          discount_value,
          scope,
          starts_at,
          ends_at,
          is_active,
          priority
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          $5,
          ($6::timestamp AT TIME ZONE 'America/La_Paz'),
          ($7::timestamp AT TIME ZONE 'America/La_Paz'),
          $8,
          $9
        )
        RETURNING id
      ),

      objetivos AS (
        INSERT INTO promotion_targets (
          promotion_id,
          product_id,
          category
        )
        SELECT
          n.id,
          t.product_id,
          t.category
        FROM nueva n
        CROSS JOIN jsonb_to_recordset($10::jsonb)
          AS t(product_id integer, category text)
        RETURNING id
      )

      SELECT id FROM nueva
    `,
    [
      d.name,
      d.description,
      d.discount_type,
      d.discount_value,
      d.scope,
      d.starts_at,
      d.ends_at,
      d.is_active,
      d.priority,
      JSON.stringify(d.targets),
    ]
  );

  return obtenerPromocion(filas[0].id);
}

export async function actualizarPromocion(id, d) {
  await sql.transaction([
    sql`
      UPDATE promotions
      SET
        name = ${d.name},
        description = ${d.description},
        discount_type = ${d.discount_type},
        discount_value = ${d.discount_value},
        scope = ${d.scope},
        starts_at = (
          ${d.starts_at}::timestamp
          AT TIME ZONE 'America/La_Paz'
        ),
        ends_at = (
          ${d.ends_at}::timestamp
          AT TIME ZONE 'America/La_Paz'
        ),
        is_active = ${d.is_active},
        priority = ${d.priority},
        updated_at = NOW()
      WHERE id = ${id}
    `,

    sql`
      DELETE FROM promotion_targets
      WHERE promotion_id = ${id}
    `,

    sql.query(
      `
        INSERT INTO promotion_targets (
          promotion_id,
          product_id,
          category
        )
        SELECT
          $1,
          t.product_id,
          t.category
        FROM jsonb_to_recordset($2::jsonb)
          AS t(product_id integer, category text)
      `,
      [Number(id), JSON.stringify(d.targets)]
    ),
  ]);

  return obtenerPromocion(id);
}

export async function cambiarEstadoPromocion(id, activa) {
  const filas = await sql`
    UPDATE promotions
    SET
      is_active = ${activa},
      updated_at = NOW()
    WHERE id = ${id}
    RETURNING id
  `;

  return filas.length > 0;
}



// =====================================================
// GESTIÓN DE INVENTARIO
// =====================================================

// Registra el movimiento y actualiza el stock en una
// única operación atómica.
export async function registrarMovimientoInventario(d) {
  const filas = await sql.query(
    `
    WITH anterior AS MATERIALIZED (
      SELECT id, name, stock
      FROM products
      WHERE id = $1
      FOR UPDATE
    ),

    actualizado AS (
      UPDATE products p
      SET stock = a.stock + $3::integer
      FROM anterior a
      WHERE p.id = a.id
        AND a.stock + $3::integer >= 0
      RETURNING
        p.id,
        p.name,
        p.stock
    ),

    movimiento AS (
      INSERT INTO inventory_movements (
        product_id,
        product_name,
        movement_type,
        quantity,
        previous_stock,
        new_stock,
        note
      )
      SELECT
        n.id,
        n.name,
        $2,
        $3,
        a.stock,
        n.stock,
        $4
      FROM actualizado n
      INNER JOIN anterior a ON a.id = n.id
      RETURNING
        id,
        product_id,
        product_name,
        movement_type,
        quantity,
        previous_stock,
        new_stock,
        note,
        created_at
    )

    SELECT * FROM movimiento
    `,
    [
      Number(d.product_id),
      d.movement_type,
      Number(d.quantity),
      d.note || "",
    ]
  );

  return filas[0] || null;
}

// Consulta del historial de movimientos.
export async function listarMovimientosInventario({
  limit = 100,
  movement_type = "",
} = {}) {
  const cantidad = Math.min(
    Math.max(Number(limit) || 100, 1),
    200
  );

  const tipos = [
    "initial",
    "purchase",
    "sale",
    "adjustment",
    "return",
    "damage",
    "other",
  ];

  const tipo = tipos.includes(movement_type)
    ? movement_type
    : null;

  return sql.query(
    `
    SELECT
      im.id,
      im.product_id,
      im.product_name,
      im.movement_type,
      im.quantity,
      im.previous_stock,
      im.new_stock,
      im.note,
      im.sale_id,
      im.created_at,
      p.name AS current_product_name
    FROM inventory_movements im
    LEFT JOIN products p
      ON p.id = im.product_id
    WHERE
      ($2::text IS NULL OR im.movement_type = $2)
    ORDER BY im.created_at DESC, im.id DESC
    LIMIT $1
    `,
    [cantidad, tipo]
  );
}
