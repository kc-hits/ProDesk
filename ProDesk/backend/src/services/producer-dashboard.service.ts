
import { pool } from "../config/database.js";

export const getProducerDashboard = async (producerId: string) => {
  const result = await pool.query(
    `
      SELECT
        (
          SELECT COUNT(*)::int
          FROM beats
          WHERE producer_id = $1
        ) AS total_beats,

        (
          SELECT COUNT(*)::int
          FROM beats
          WHERE producer_id = $1
            AND status = 'published'
        ) AS published_beats,

        (
          SELECT COUNT(*)::int
          FROM order_items oi
          INNER JOIN orders o
            ON o.id = oi.order_id
          WHERE oi.producer_id = $1
            AND o.status = 'completed'
            AND EXISTS (
              SELECT 1
              FROM payments p
              WHERE p.order_id = o.id
                AND p.status = 'successful'
            )
        ) AS total_sales,

        (
          SELECT COALESCE(SUM(oi.unit_price), 0)
          FROM order_items oi
          INNER JOIN orders o
            ON o.id = oi.order_id
          WHERE oi.producer_id = $1
            AND o.status = 'completed'
            AND EXISTS (
              SELECT 1
              FROM payments p
              WHERE p.order_id = o.id
                AND p.status = 'successful'
            )
        ) AS total_revenue,

        (
          SELECT COUNT(*)::int
          FROM custom_orders
          WHERE producer_id = $1
        ) AS custom_orders_count,

        (
          SELECT COUNT(*)::int
          FROM reviews
          WHERE producer_id = $1
        ) AS reviews_count,

        (
          SELECT COALESCE(ROUND(AVG(rating)::numeric, 1), 0)
          FROM reviews
          WHERE producer_id = $1
        ) AS average_rating
    `,
    [producerId],
  );

  return result.rows[0];
};
