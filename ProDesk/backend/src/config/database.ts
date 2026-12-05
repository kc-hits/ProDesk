
import dotenv from 'dotenv';
import { Pool } from 'pg';

dotenv.config();

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

pool.on('connect', () => {
  console.log('PostgreSQL connected successfully.');
});

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL error:', error);
});

export const testDatabaseConnection = async () => {
  const result = await pool.query('SELECT NOW()');
  return result.rows[0];
};
