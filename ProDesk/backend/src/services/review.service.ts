import { pool } from "../config/database.js";

// Get reviews of a beat
export const getBeatReviews = async (beatId: string) => {
  const result = await pool.query(
    `
      SELECT
        r.id,
        r.beat_id,
        r.artist_id,
        u.full_name AS artist_name,
        r.rating,
        r.comment,
        r.created_at,
        r.updated_at
      FROM reviews r
      JOIN users u ON u.id = r.artist_id
      WHERE r.beat_id = $1
        AND r.status = 'published'
      ORDER BY r.created_at DESC
    `,
    [beatId],
  );

  return result.rows;
};

// Get beat rating summary
export const getBeatRatingSummary = async (beatId: string) => {
  const result = await pool.query(
    `
      SELECT
        COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS average_rating,
        COUNT(*)::int AS total_reviews
      FROM reviews
      WHERE beat_id = $1
        AND status = 'published'
    `,
    [beatId],
  );

  return result.rows[0];
};

// Create review
export const createReview = async (
  beatId: string,
  artistId: string,
  rating: number,
  comment: string | null,
) => {
  const result = await pool.query(
    `
      INSERT INTO reviews (
        beat_id,
        artist_id,
        producer_id,
        rating,
        comment
      )
      SELECT
        b.id,
        $2,
        b.producer_id,
        $3,
        $4
      FROM beats b
      WHERE b.id = $1
        AND b.status = 'published'
        AND b.producer_id <> $2
      RETURNING *
    `,
    [beatId, artistId, rating, comment],
  );

  return result.rows[0] ?? null;
};

// Update own review
export const updateReview = async (
  reviewId: string,
  artistId: string,
  rating: number,
  comment: string | null,
) => {
  const result = await pool.query(
    `
      UPDATE reviews
      SET
        rating = $1,
        comment = $2,
        updated_at = NOW()
      WHERE id = $3
        AND artist_id = $4
        AND status = 'published'
      RETURNING *
    `,
    [rating, comment, reviewId, artistId],
  );

  return result.rows[0] ?? null;
};

// Delete own review
export const deleteReview = async (reviewId: string, artistId: string) => {
  const result = await pool.query(
    `
      DELETE FROM reviews
      WHERE id = $1
        AND artist_id = $2
      RETURNING id
    `,
    [reviewId, artistId],
  );

  return result.rows[0] ?? null;
};
// Get all reviews written by an artist
export const getArtistReviews = async (artistId: string) => {
  const result = await pool.query(
    `
      SELECT
        r.id,
        r.beat_id,
        r.rating,
        r.comment,
        r.status,
        r.created_at,
        r.updated_at,
        b.title AS beat_title,
        b.cover_image_url AS beat_cover_image,
        u.full_name AS producer_name
      FROM reviews r
      JOIN beats b ON b.id = r.beat_id
      JOIN users u ON u.id = r.producer_id
      WHERE r.artist_id = $1
      ORDER BY r.created_at DESC
    `,
    [artistId],
  );

  return result.rows;
};

// Get reviews received by a producer

// Get reviews received by a producer
export const getProducerReviews = async (producerId: string) => {
  const result = await pool.query(
    `
      SELECT
        r.id,
        r.beat_id,
        r.artist_id,
        r.rating,
        r.comment,
        r.status,
        r.created_at,
        r.updated_at,
        b.title AS beat_title,
        b.cover_image_url AS beat_cover_image,
        u.full_name AS artist_name,
        rr.status AS report_status,
        rr.admin_note AS report_admin_note
      FROM reviews r
      JOIN beats b ON b.id = r.beat_id
      JOIN users u ON u.id = r.artist_id
      LEFT JOIN review_reports rr
        ON rr.review_id = r.id
        AND rr.producer_id = $1
      WHERE r.producer_id = $1
        AND r.status = 'published'
      ORDER BY r.created_at DESC
    `,
    [producerId],
  );

  return result.rows;
};

