import { pool } from "../config/database.js";

// دریافت تمام ژانرها
export const getGenres = async () => {
  const result = await pool.query(
    `SELECT id, name, slug
     FROM genres
     ORDER BY name ASC`
  );

  return result.rows;
};

// دریافت زیرژانرها
// در صورت ارسال genreId فقط زیرژانرهای همان ژانر برگردانده می‌شوند.
export const getSubgenres = async (genreId?: string) => {
  if (genreId) {
    const result = await pool.query(
      `SELECT id, genre_id, name, slug
       FROM subgenres
       WHERE genre_id = $1
       ORDER BY name ASC`,
      [genreId]
    );

    return result.rows;
  }

  const result = await pool.query(
    `SELECT id, genre_id, name, slug
     FROM subgenres
     ORDER BY name ASC`
  );

  return result.rows;
};

// دریافت تمام مودهای موسیقی
export const getMoods = async () => {
  const result = await pool.query(
    `SELECT id, name, slug
     FROM moods
     ORDER BY name ASC`
  );

  return result.rows;
};

// دریافت تمام لایسنس‌ها
export const getLicenses = async () => {
  const result = await pool.query(
    `SELECT id, name, description
     FROM licenses
     ORDER BY name ASC`
  );

  return result.rows;
};