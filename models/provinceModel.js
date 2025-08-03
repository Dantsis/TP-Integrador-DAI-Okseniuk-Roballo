import pool from '../config/db.js';

export const listProvinces = async (limit=10, offset=0) => {
  const { rows } = await pool.query(
    'SELECT * FROM provinces ORDER BY display_order NULLS LAST, name LIMIT $1 OFFSET $2',
    [limit, offset]);
  const { rows: [{ count }] } = await pool.query('SELECT COUNT(*) FROM provinces');
  return { collection: rows, pagination: { limit, offset, total: Number(count) } };
};
