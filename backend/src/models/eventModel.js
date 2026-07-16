const { pool } = require('../config/db');

module.exports = {
  async list() {
    const r = await pool.query('SELECT * FROM events ORDER BY starts_at ASC');
    return r.rows;
  },
  async get(id) {
    const r = await pool.query('SELECT * FROM events WHERE id=$1', [id]);
    return r.rows[0];
  },
  async create(e) {
    const r = await pool.query(
      `INSERT INTO events (title,description,location,starts_at,capacity,category,image_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [e.title, e.description || '', e.location, e.starts_at, e.capacity, e.category || 'General', e.image_url || null]
    );
    return r.rows[0];
  },
  async update(id, e) {
    const r = await pool.query(
      `UPDATE events SET title=$1, description=$2, location=$3, starts_at=$4, capacity=$5, category=$6, image_url=$7
       WHERE id=$8 RETURNING *`,
      [e.title, e.description || '', e.location, e.starts_at, e.capacity, e.category || 'General', e.image_url || null, id]
    );
    return r.rows[0];
  },
  async remove(id) {
    await pool.query('DELETE FROM events WHERE id=$1', [id]);
  },
};
