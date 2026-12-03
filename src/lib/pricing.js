export const ES_OFERTA_MANUAL_SQL = `
  (p.old_price IS NOT NULL AND p.old_price::numeric > p.price::numeric)
`;

export const PROMOCION_VIGENTE_JOIN = `
  LEFT JOIN LATERAL (
    SELECT
      pr.id,
      pr.name,
      pr.discount_type,
      pr.discount_value,
      pr.priority,
      pr.scope
    FROM promotions pr
    WHERE
      pr.is_active = TRUE
      AND pr.starts_at <= NOW()
      AND pr.ends_at > NOW()
      AND NOT ${ES_OFERTA_MANUAL_SQL}
      AND (
        pr.scope = 'all'

        OR (
          pr.scope = 'category'
          AND EXISTS (
            SELECT 1
            FROM promotion_targets pt
            WHERE pt.promotion_id = pr.id
              AND pt.category = p.category
          )
        )

        OR (
          pr.scope = 'product'
          AND EXISTS (
            SELECT 1
            FROM promotion_targets pt
            WHERE pt.promotion_id = pr.id
              AND pt.product_id = p.id
          )
        )
      )
    ORDER BY
      pr.priority DESC,
      CASE pr.scope
        WHEN 'product' THEN 3
        WHEN 'category' THEN 2
        ELSE 1
      END DESC,
      pr.id DESC
    LIMIT 1
  ) promo ON TRUE
`;

export const PRECIO_EFECTIVO_SQL = `
  CASE
    WHEN ${ES_OFERTA_MANUAL_SQL}
      THEN p.price::numeric

    WHEN promo.id IS NOT NULL
      THEN GREATEST(
        0::numeric,
        ROUND(
          CASE
            WHEN promo.discount_type = 'percentage'
              THEN p.price::numeric *
                (100::numeric - promo.discount_value) / 100::numeric
            ELSE p.price::numeric - promo.discount_value
          END
        )
      )

    ELSE p.price::numeric
  END::integer
`;

export const PRODUCTOS_CON_PRECIO = `
  SELECT
    q.*,

    CASE
      WHEN q.discount_reference_price IS NULL THEN 0
      ELSE GREATEST(
        0,
        q.discount_reference_price - q.effective_price
      )
    END::integer AS discount_amount,

    CASE
      WHEN q.discount_reference_price IS NULL
        OR q.discount_reference_price = 0
        THEN 0
      ELSE ROUND(
        (
          (q.discount_reference_price - q.effective_price)::numeric
          * 100
        ) / q.discount_reference_price::numeric
      )::integer
    END AS discount_percent

  FROM (
    SELECT
      p.*,

      ${PRECIO_EFECTIVO_SQL} AS effective_price,

      CASE
        WHEN ${ES_OFERTA_MANUAL_SQL}
          THEN p.old_price::numeric
        WHEN promo.id IS NOT NULL
          THEN p.price::numeric
        ELSE NULL
      END::integer AS discount_reference_price,

      CASE
        WHEN ${ES_OFERTA_MANUAL_SQL}
          THEN 'manual'
        WHEN promo.id IS NOT NULL
          THEN 'promotion'
        ELSE NULL
      END AS discount_source,

      CASE
        WHEN NOT ${ES_OFERTA_MANUAL_SQL}
          THEN promo.id
        ELSE NULL
      END AS promotion_id,

      CASE
        WHEN NOT ${ES_OFERTA_MANUAL_SQL}
          THEN promo.name
        ELSE NULL
      END AS promotion_name

    FROM products p
    ${PROMOCION_VIGENTE_JOIN}
  ) q
`;
