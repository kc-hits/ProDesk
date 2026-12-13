
import { pool } from "../config/database.js";

// Create a report for a review
export const createReviewReport = async (
  reviewId: string,
  producerId: string,
  reason: string,
  description: string | null,
) => {
  const result = await pool.query(
    `
      INSERT INTO review_reports (
        review_id,
        producer_id,
        reason,
        description
      )
      SELECT
        r.id,
        r.producer_id,
        $3,
        $4
      FROM reviews r
      WHERE r.id = $1
        AND r.producer_id = $2
        AND r.status = 'published'
      ON CONFLICT (review_id, producer_id) DO NOTHING
      RETURNING *
    `,
    [reviewId, producerId, reason, description],
  );

  return result.rows[0] ?? null;
};
