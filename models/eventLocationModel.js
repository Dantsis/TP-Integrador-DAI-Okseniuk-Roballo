import pool from '../config/db.js';

export const listEventLocations = async (creatorId, limit=10, offset=0) => {
  const { rows } = await pool.query(
    `SELECT * FROM event_locations WHERE id_creator_user=$1
     LIMIT $2 OFFSET $3`, [creatorId, limit, offset]);
  const { rows: [{ count }] } =
    await pool.query('SELECT COUNT(*) FROM event_locations WHERE id_creator_user=$1', [creatorId]);
  return { collection: rows, pagination: { limit, offset, total: Number(count) } };
};

export const getEventLocation = async (id) => {
  const { rows } = await pool.query('SELECT * FROM event_locations WHERE id=$1', [id]);
  return rows[0];
};

export const insertEventLocation = async (loc) => {
  const { rows } = await pool.query(
    `INSERT INTO event_locations
     (id_location, name, full_address, max_capacity, latitude, longitude, id_creator_user)
     VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
    [loc.id_location, loc.name, loc.full_address, loc.max_capacity,
     loc.latitude, loc.longitude, loc.id_creator_user]
  );
  return rows[0];
};

export const updateEventLocation = async (loc) => {
  const { rows } = await pool.query(
    `UPDATE event_locations SET
       id_location=$2, name=$3, full_address=$4, max_capacity=$5,
       latitude=$6, longitude=$7
     WHERE id=$1 RETURNING *`,
    [loc.id, loc.id_location, loc.name, loc.full_address, loc.max_capacity,
     loc.latitude, loc.longitude]
  );
  return rows[0];
};

export const deleteEventLocation = async (id) =>
  pool.query('DELETE FROM event_locations WHERE id=$1', [id]);
