const { pool } = require('../config/db');

const publicCols = 'id, name, email, role, created_at';

module.exports = {
  async findByEmail(email) {
    const r = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    return r.rows[0];
  },
  async findById(id) {
    const r = await pool.query(`SELECT ${publicCols} FROM users WHERE id=$1`, [id]);
    return r.rows[0];
  },
  async create({ name, email, password_hash, role = 'user' }) {
    const r = await pool.query(
      `INSERT INTO users (name,email,password_hash,role) VALUES ($1,$2,$3,$4) RETURNING ${publicCols}`,
      [name, email, password_hash, role]
    );
    return r.rows[0];
  },
  async update(id, { name, email, password_hash }) {
    const fields = [];
    const values = [];
    let i = 1;
    if (name !== undefined) { fields.push(`name=$${i++}`); values.push(name); }
    if (email !== undefined) { fields.push(`email=$${i++}`); values.push(email); }
    if (password_hash !== undefined) { fields.push(`password_hash=$${i++}`); values.push(password_hash); }
    if (!fields.length) return this.findById(id);
    values.push(id);
    const r = await pool.query(
      `UPDATE users SET ${fields.join(',')} WHERE id=$${i} RETURNING ${publicCols}`,
      values
    );
    return r.rows[0];
  },
};
