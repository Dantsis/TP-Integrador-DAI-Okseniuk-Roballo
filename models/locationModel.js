import pool from '../config/db.js';

export const listLocations = async ({ limit=10, offset=0, provinceId }) => {
  const params=[limit,offset];
  const where = provinceId ? `WHERE id_province=$${params.push(provinceId)}` : '';
  const { rows } = await pool.query(
      `SELECT * FROM locations ${where} ORDER BY name LIMIT $1 OFFSET $2`, params);
  const { rows: [{ count }] } = await pool.query(
      `SELECT COUNT(*) FROM locations ${where}`, params.slice(2));
  return { collection: rows, pagination: { limit, offset, total:Number(count) } };
};
