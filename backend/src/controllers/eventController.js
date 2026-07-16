const { z } = require('zod');
const events = require('../models/eventModel');

const eventSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(4000).optional().default(''),
  location: z.string().min(1).max(200),
  starts_at: z.string().min(1),
  capacity: z.number().int().positive(),
  category: z.string().max(80).optional().default('General'),
  image_url: z.string().url().optional().nullable(),
});

module.exports = {
  eventSchema,
  async list(req, res) { res.json({ events: await events.list() }); },
  async get(req, res) {
    const e = await events.get(req.params.id);
    if (!e) return res.status(404).json({ error: 'Not found' });
    res.json({ event: e });
  },
  async create(req, res) { res.status(201).json({ event: await events.create(req.body) }); },
  async update(req, res) {
    const e = await events.update(req.params.id, req.body);
    if (!e) return res.status(404).json({ error: 'Not found' });
    res.json({ event: e });
  },
  async remove(req, res) { await events.remove(req.params.id); res.status(204).end(); },
};
