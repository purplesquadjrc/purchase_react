const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

let mockSchedules = [];
let nextId = 1;

// GET /api/payments/:poId
router.get('/:poId', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    if (isDbAvailable()) {
      const r = await query(
        `SELECT ps.*, pt.amount as paid_tx_amount, pt.payment_date as tx_date, pt.transaction_ref
         FROM payment_schedule ps
         LEFT JOIN payment_transaction pt ON pt.schedule_id=ps.id
         WHERE ps.po_id=$1 ORDER BY ps.id`,
        [poId]
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: mockSchedules.filter(s => s.po_id == poId) });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// POST /api/payments/:poId/schedule
router.post('/:poId/schedule', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    const schedules = Array.isArray(req.body) ? req.body : [req.body];
    const results = [];
    if (isDbAvailable()) {
      for (const s of schedules) {
        const r = await query(
          `INSERT INTO payment_schedule (po_id,schedule_type,label,percentage,amount,due_date,status,notes)
           VALUES ($1,$2,$3,$4,$5,$6,'Pending',$7) RETURNING *`,
          [poId, s.schedule_type||'full', s.label, s.percentage||0, s.amount||0, s.due_date, s.notes]
        );
        results.push(r.rows[0]);
      }
      return res.status(201).json({ success: true, data: results });
    }
    for (const s of schedules) {
      const ns = { ...s, id: nextId++, po_id: parseInt(poId), status: 'Pending' };
      mockSchedules.push(ns);
      results.push(ns);
    }
    res.status(201).json({ success: true, data: results });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/payments/schedule/:id
router.put('/schedule/:id', authenticate, async (req, res) => {
  try {
    const { status, paid_date, notes } = req.body;
    if (isDbAvailable()) {
      const r = await query(
        `UPDATE payment_schedule SET status=COALESCE($1,status),paid_date=$2,notes=COALESCE($3,notes),updated_at=NOW()
         WHERE id=$4 RETURNING *`,
        [status, paid_date, notes, req.params.id]
      );
      if (!r.rows.length) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, data: r.rows[0] });
    }
    const idx = mockSchedules.findIndex(s => s.id == req.params.id);
    if (idx < 0) return res.status(404).json({ success: false, message: 'Not found' });
    mockSchedules[idx] = { ...mockSchedules[idx], status, paid_date, notes };
    res.json({ success: true, data: mockSchedules[idx] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/payments/transactions/:poId
router.get('/transactions/:poId', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        'SELECT * FROM payment_transaction WHERE po_id=$1 ORDER BY payment_date DESC',
        [req.params.poId]
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
