
import { pool } from "../config/database.js";



export const getUserProfile = async (
  userId: string,
  role: "artist" | "producer" | "admin",
) => {
  if (role === "artist") {
    const result = await pool.query(
      `SELECT
        u.id,
        u.full_name,
        u.email,
        u.role,
        ap.artist_name,
        ap.avatar_url,
        ap.bio,
        ap.social_links
       FROM users u
       LEFT JOIN artist_profiles ap ON ap.user_id = u.id
       WHERE u.id = $1`,
      [userId],
    );

    return result.rows[0] || null;
  }

  if (role === "producer") {
    const result = await pool.query(
      `SELECT
        u.id,
        u.full_name,
        u.email,
        u.role,
        pp.producer_name,
        pp.avatar_url,
        pp.bio,
        pp.social_links
       FROM users u
       LEFT JOIN producer_profiles pp ON pp.user_id = u.id
       WHERE u.id = $1`,
      [userId],
    );

    return result.rows[0] || null;
  }

  if (role === "admin") {
    const result = await pool.query(
      `SELECT
        u.id,
        u.full_name,
        u.email,
        u.role
       FROM users u
       WHERE u.id = $1`,
      [userId],
    );

    return result.rows[0] || null;
  }

  return null;
};

interface UpdateProfileData {
  full_name?: string;
  email?: string;
  artist_name?: string | null;
  producer_name?: string | null;
  bio?: string | null;
  social_links?: Record<string, string>;
}

export const updateUserProfile = async (
  userId: string,
  role: "artist" | "producer" | "admin",
  data: UpdateProfileData,
) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Update common user information
    const userFields: string[] = [];
    const userValues: unknown[] = [];

    if (data.full_name !== undefined) {
      userValues.push(data.full_name);
      userFields.push(`full_name = $${userValues.length}`);
    }

    if (data.email !== undefined) {
      userValues.push(data.email);
      userFields.push(`email = $${userValues.length}`);
    }

    if (userFields.length > 0) {
      userValues.push(userId);

      await client.query(
        `
          UPDATE users
          SET ${userFields.join(", ")},
              updated_at = CURRENT_TIMESTAMP
          WHERE id = $${userValues.length}
        `,
        userValues,
      );
    }

    // Update artist profile
    if (role === "artist") {
      await client.query(
        `
          INSERT INTO artist_profiles (
            user_id,
            artist_name,
            bio,
            social_links
          )
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (user_id)
          DO UPDATE SET
            artist_name = CASE
              WHEN $5 THEN EXCLUDED.artist_name
              ELSE artist_profiles.artist_name
            END,
            bio = CASE
              WHEN $6 THEN EXCLUDED.bio
              ELSE artist_profiles.bio
            END,
            social_links = CASE
              WHEN $7 THEN EXCLUDED.social_links
              ELSE artist_profiles.social_links
            END,
            updated_at = CURRENT_TIMESTAMP
        `,
        [
          userId,
          data.artist_name ?? null,
          data.bio ?? null,
          data.social_links ?? {},
          data.artist_name !== undefined,
          data.bio !== undefined,
          data.social_links !== undefined,
        ],
      );
    }

    // Update producer profile
    if (role === "producer") {
      await client.query(
        `
          INSERT INTO producer_profiles (
            user_id,
            producer_name,
            bio,
            social_links
          )
          VALUES ($1, $2, $3, $4)
          ON CONFLICT (user_id)
          DO UPDATE SET
            producer_name = CASE
              WHEN $5 THEN EXCLUDED.producer_name
              ELSE producer_profiles.producer_name
            END,
            bio = CASE
              WHEN $6 THEN EXCLUDED.bio
              ELSE producer_profiles.bio
            END,
            social_links = CASE
              WHEN $7 THEN EXCLUDED.social_links
              ELSE producer_profiles.social_links
            END,
            updated_at = CURRENT_TIMESTAMP
        `,
        [
          userId,
          data.producer_name ?? null,
          data.bio ?? null,
          data.social_links ?? {},
          data.producer_name !== undefined,
          data.bio !== undefined,
          data.social_links !== undefined,
        ],
      );
    }

    await client.query("COMMIT");

    return await getUserProfile(userId, role);
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const checkEmailExists = async (
  email: string,
  userId: string,
): Promise<boolean> => {
  const result = await pool.query(
    `
      SELECT 1
      FROM users
      WHERE LOWER(email) = LOWER($1)
        AND id != $2
      LIMIT 1
    `,
    [email, userId],
  );

  return result.rowCount !== null && result.rowCount > 0;
};