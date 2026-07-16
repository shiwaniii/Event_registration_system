const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const users = require('../models/userModel');

const loginSchema = z.object({ email: z.string().email(), password: z.string().min(1) });
const signupSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(160),
  password: z.string().min(6).max(200),
});

function sign(user) {
  return jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

module.exports = {
  loginSchema, signupSchema,
  async login(req, res) {
    const { email, password } = req.body;
    const u = await users.findByEmail(email);
    if (!u || !(await bcrypt.compare(password, u.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = sign(u);
    res.json({ token, user: { id: u.id, name: u.name, email: u.email, role: u.role } });
  },
  async signup(req, res) {
    const { name, email, password } = req.body;
    const exists = await users.findByEmail(email);
    if (exists) return res.status(409).json({ error: 'Email already in use' });
    const hash = await bcrypt.hash(password, 10);
    const u = await users.create({ name, email, password_hash: hash, role: 'user' });
    const token = sign(u);
    res.status(201).json({ token, user: u });
  },
  async me(req, res) {
    const u = await users.findById(req.user.id);
    if (!u) return res.status(404).json({ error: 'Not found' });
    res.json({ user: u });
  },
};
