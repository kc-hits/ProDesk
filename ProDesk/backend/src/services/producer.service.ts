
import { pool } from "../config/database.js";

export const getAllActiveProducers = async () => {
  const result = await pool.query(
    `
      SELECT
        pp.user_id AS id,
        COALESCE(
          NULLIF(pp.producer_name, ''),
          u.full_name
        ) AS name,
        pp.avatar_url,
        pp.bio

      FROM producer_profiles pp

      INNER JOIN users u
        ON u.id = pp.user_id

      WHERE u.status = 'active'

      ORDER BY name ASC
    `,
  );

  return result.rows;
};
