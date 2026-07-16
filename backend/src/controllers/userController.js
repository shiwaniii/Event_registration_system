const bcrypt = require('bcryptjs');
const { z } = require('zod');
const users = require('../models/userModel');

const updateSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  email: z.string().email().max(160).optional(),
  password: z.string().min(6).max(200).optional(),
});

module.exports = {
  updateSchema,
  async updateMe(req, res) {
    const patch = { ...req.body };
    if (patch.password) { patch.password_hash = await bcrypt.hash(patch.password, 10); delete patch.password; }
    if (patch.email) {
      const other = await users.findByEmail(patch.email);
      if (other && other.id !== req.user.id) return res.status(409).json({ error: 'Email in use' });
    }
    const u = await users.update(req.user.id, patch);
    res.json({ user: u });
  },
};
