import pool from '../config/db.js';

export const listTags = async () => {
  const { rows } = await pool.query('SELECT * FROM tags ORDER BY name');
  return rows;
};
