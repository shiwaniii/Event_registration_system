const regs = require('../models/registrationModel');

function toCSV(rows) {
  const cols = ['id','status','registered_at','cancelled_at','user_id','user_name','user_email','event_id','event_title','event_starts_at'];
  const esc = (v) => {
    if (v === null || v === undefined) return '';
    const s = String(v).replace(/"/g,'""');
    return /[",\n]/.test(s) ? `"${s}"` : s;
  };
  return [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n');
}

module.exports = {
  async register(req, res) {
    const eventId = parseInt(req.params.eventId, 10);
    const reg = await regs.register(req.user.id, eventId);
    res.status(201).json({ registration: reg });
  },
  async cancel(req, res) {
    await regs.cancel(req.user.id, parseInt(req.params.id, 10), req.body?.reason || null);
    res.status(204).end();
  },
  async mine(req, res) { res.json({ registrations: await regs.listForUser(req.user.id) }); },
  async adminList(req, res) {
    const rows = await regs.listAll({
      eventId: req.query.eventId ? parseInt(req.query.eventId,10) : undefined,
      status: req.query.status || undefined,
      from: req.query.from || undefined,
      to: req.query.to || undefined,
    });
    res.json({ registrations: rows });
  },
  async adminExport(req, res) {
    const rows = await regs.listAll({
      eventId: req.query.eventId ? parseInt(req.query.eventId,10) : undefined,
      status: req.query.status || undefined,
      from: req.query.from || undefined,
      to: req.query.to || undefined,
    });
    res.setHeader('Content-Type','text/csv');
    res.setHeader('Content-Disposition','attachment; filename="registrations.csv"');
    res.send(toCSV(rows));
  },
};
