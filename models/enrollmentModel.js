import pool from '../config/db.js';

export const isUserEnrolled = async (eventId, userId) => {
  const { rows } = await pool.query(
    'SELECT 1 FROM event_enrollments WHERE id_event=$1 AND id_user=$2',
    [eventId, userId]);
  return !!rows.length;
};

export const countEnrolled = async (eventId) => {
  const { rows: [{ count }] } =
    await pool.query('SELECT COUNT(*) FROM event_enrollments WHERE id_event=$1', [eventId]);
  return Number(count);
};

export const enrollUser = async (eventId, userId) =>
  pool.query(
    `INSERT INTO event_enrollments
     (id_event, id_user, registration_date_time, attended)
     VALUES ($1,$2,now(),B'0')`,
    [eventId, userId]);

export const unEnrollUser = async (eventId, userId) =>
  pool.query('DELETE FROM event_enrollments WHERE id_event=$1 AND id_user=$2',
             [eventId, userId]);

export const listParticipants = async (eventId) => {
  const { rows } = await pool.query(
    `SELECT
        json_build_object(
          'id', u.id,
          'username', u.username,
          'first_name', u.first_name,
          'last_name', u.last_name
        )   AS user,
        ee.attended,
        ee.rating,
        ee.description
     FROM event_enrollments ee
     JOIN users u ON u.id = ee.id_user
     WHERE id_event=$1`, [eventId]);
  return rows;
};
