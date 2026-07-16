const { pool } = require('../config/db');

module.exports = {
  /**
   * Register user for event with pessimistic locking to prevent race conditions.
   * Steps (in a single transaction):
   *   1. SELECT ... FOR UPDATE on the event row.
   *   2. Ensure not already actively registered.
   *   3. Ensure registered_count < capacity.
   *   4. Insert registration, increment counter.
   * A CHECK (registered_count <= capacity) is the final DB-level guard.
   */
  async register(userId, eventId) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const ev = await client.query(
        'SELECT * FROM events WHERE id=$1 FOR UPDATE',
        [eventId],
      );
      if (!ev.rowCount) {
        const e = new Error('Event not found');
        e.status = 404;
        throw e;
      }
      const event = ev.rows[0];

      const existing = await client.query(
        `SELECT id FROM registrations WHERE event_id=$1 AND user_id=$2 AND status='active'`,
        [eventId, userId],
      );
      if (existing.rowCount) {
        const e = new Error('Already registered');
        e.status = 409;
        throw e;
      }

      if (event.registered_count >= event.capacity) {
        const e = new Error('Event is full');
        e.status = 409;
        throw e;
      }

      const reg = await client.query(
        `INSERT INTO registrations (event_id,user_id) VALUES ($1,$2) RETURNING *`,
        [eventId, userId],
      );
      await client.query(
        `UPDATE events SET registered_count = registered_count + 1 WHERE id=$1`,
        [eventId],
      );
      await client.query('COMMIT');
      return reg.rows[0];
    } catch (e) {
      await client.query('ROLLBACK');
      if (e?.code === '23505') {
        const duplicateError = new Error('Already registered');
        duplicateError.status = 409;
        throw duplicateError;
      }
      throw e;
    } finally {
      client.release();
    }
  },

  async cancel(userId, registrationId, reason = null) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const r = await client.query(
        'SELECT * FROM registrations WHERE id=$1 FOR UPDATE',
        [registrationId],
      );
      if (!r.rowCount) {
        const e = new Error('Registration not found');
        e.status = 404;
        throw e;
      }
      const reg = r.rows[0];
      if (reg.user_id !== userId) {
        const e = new Error('Forbidden');
        e.status = 403;
        throw e;
      }
      if (reg.status !== 'active') {
        const e = new Error('Already cancelled');
        e.status = 409;
        throw e;
      }

      await client.query('SELECT id FROM events WHERE id=$1 FOR UPDATE', [
        reg.event_id,
      ]);
      await client.query(
        `UPDATE registrations SET status='cancelled', cancelled_at=NOW() WHERE id=$1`,
        [registrationId],
      );
      await client.query(
        `UPDATE events SET registered_count = GREATEST(registered_count - 1, 0) WHERE id=$1`,
        [reg.event_id],
      );
      await client.query(
        `INSERT INTO cancellation_logs (registration_id,event_id,user_id,reason) VALUES ($1,$2,$3,$4)`,
        [reg.id, reg.event_id, reg.user_id, reason],
      );
      await client.query('COMMIT');
    } catch (e) {
      await client.query('ROLLBACK');
      throw e;
    } finally {
      client.release();
    }
  },

  async listForUser(userId) {
    const r = await pool.query(
      `SELECT r.*, e.title, e.location, e.starts_at, e.image_url, e.capacity, e.registered_count
       FROM registrations r JOIN events e ON e.id=r.event_id
       WHERE r.user_id=$1 ORDER BY r.registered_at DESC`,
      [userId],
    );
    return r.rows;
  },

  /** Admin view with filters */
  async listAll({ eventId, status, from, to } = {}) {
    const where = [];
    const params = [];
    let i = 1;
    if (eventId) {
      where.push(`r.event_id=$${i++}`);
      params.push(eventId);
    }
    if (status) {
      where.push(`r.status=$${i++}`);
      params.push(status);
    }
    if (from) {
      where.push(`r.registered_at >= $${i++}`);
      params.push(from);
    }
    if (to) {
      where.push(`r.registered_at <= $${i++}`);
      params.push(to);
    }
    const sql = `
      SELECT r.id, r.status, r.registered_at, r.cancelled_at,
             u.id as user_id, u.name as user_name, u.email as user_email,
             e.id as event_id, e.title as event_title, e.starts_at as event_starts_at
      FROM registrations r
      JOIN users u ON u.id=r.user_id
      JOIN events e ON e.id=r.event_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY r.registered_at DESC`;
    const r = await pool.query(sql, params);
    return r.rows;
  },
};
