import pool from '../config/db.js';

const baseSelect = `
SELECT  e.*,
        json_build_object(
          'id', el.id,
          'name', el.name,
          'full_address', el.full_address,
          'max_capacity', el.max_capacity,
          'latitude', el.latitude,
          'longitude', el.longitude,
          'location', json_build_object(
              'id', l.id,
              'name', l.name,
              'latitude', l.latitude,
              'longitude', l.longitude,
              'province', json_build_object(
                  'id', p.id,
                  'name', p.name,
                  'full_name', p.full_name,
                  'latitude', p.latitude,
                  'longitude', p.longitude
              )
          )
        ) AS event_location,
        (SELECT json_agg(t) FROM (
          SELECT t.id, t.name
          FROM tags t
          JOIN event_tags et ON et.id_tag = t.id
          WHERE et.id_event = e.id
        ) t) AS tags,
        json_build_object(
           'id', u.id,
           'username', u.username,
           'first_name', u.first_name,
           'last_name', u.last_name
        ) AS creator_user
FROM events         e
JOIN event_locations el ON el.id = e.id_event_location
JOIN locations       l  ON l.id  = el.id_location
JOIN provinces       p  ON p.id  = l.id_province
JOIN users           u  ON u.id  = e.id_creator_user
`;

export const listEvents = async ({ limit=10, offset=0, name, startdate, tag }) => {
  const where = [];
  const params = [];

  if (name)        { params.push(`%${name}%`);   where.push(`e.name ILIKE $${params.length}`); }
  if (startdate)   { params.push(startdate);     where.push(`DATE(e.start_date) = $${params.length}`); }
  if (tag) {
    params.push(tag);
    where.push(`EXISTS (SELECT 1 FROM event_tags et
                        JOIN tags t ON t.id = et.id_tag
                        WHERE et.id_event = e.id
                        AND t.name ILIKE $${params.length})`);
  }
  params.push(limit, offset);

  const sql = `${baseSelect}
               ${where.length ? 'WHERE '+where.join(' AND ') : ''}
               ORDER BY e.start_date
               LIMIT $${params.length-1} OFFSET $${params.length}`;
  const { rows } = await pool.query(sql, params);

  const { rows: [{ count }] } =
        await pool.query(`SELECT COUNT(*) FROM events e ${where.length ? 'WHERE '+where.join(' AND ') : ''}`, params.slice(0,-2));

  return { collection: rows, pagination: { limit, offset, total: Number(count) } };
};

export const getEvent = async (id) => {
  const { rows } = await pool.query(baseSelect + ' WHERE e.id=$1', [id]);
  return rows[0];
};

export const insertEvent = async (ev) => {
  const { rows } = await pool.query(
    `INSERT INTO events
     (name, description, id_event_category, id_event_location, start_date,
      duration_in_minutes, price, enabled_for_enrollment, max_assistance, id_creator_user)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [
      ev.name, ev.description, ev.id_event_category, ev.id_event_location,
      ev.start_date, ev.duration_in_minutes, ev.price,
      ev.enabled_for_enrollment, ev.max_assistance, ev.id_creator_user
    ]
  );
  return rows[0];
};

export const updateEvent = async (ev) => {
  const { rows } = await pool.query(
    `UPDATE events SET
       name=$2, description=$3, id_event_category=$4, id_event_location=$5,
       start_date=$6, duration_in_minutes=$7, price=$8,
       enabled_for_enrollment=$9, max_assistance=$10
     WHERE id=$1 RETURNING *`,
    [
      ev.id, ev.name, ev.description, ev.id_event_category, ev.id_event_location,
      ev.start_date, ev.duration_in_minutes, ev.price,
      ev.enabled_for_enrollment, ev.max_assistance
    ]
  );
  return rows[0];
};

export const deleteEvent = async (id) => {
  await pool.query('DELETE FROM events WHERE id=$1', [id]);
};
