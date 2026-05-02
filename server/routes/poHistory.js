const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

// GET /api/po-history - all events (recent)
router.get('/', authenticate, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 100;
    if (isDbAvailable()) {
      const r = await query(
        `SELECT ph.*, po.vendor_name, po.total_amount
         FROM po_history ph
         LEFT JOIN purchase_order po ON po.id=ph.po_id
         ORDER BY ph.created_at DESC LIMIT $1`,
        [limit]
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/po-history/:poId
router.get('/:poId', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        'SELECT * FROM po_history WHERE po_id=$1 ORDER BY created_at DESC',
        [req.params.poId]
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// POST /api/po-history/:poId — add custom event
router.post('/:poId', authenticate, async (req, res) => {
  try {
    const { event_type, description, event_data } = req.body;
    if (isDbAvailable()) {
      const r = await query(
        `INSERT INTO po_history (po_id,po_number,event_type,description,performed_by,performed_by_name,event_data)
         SELECT $1, po_number, $2, $3, $4, $5, $6 FROM purchase_order WHERE id=$1 RETURNING *`,
        [req.params.poId, event_type, description, req.user.id, req.user.full_name, event_data ? JSON.stringify(event_data) : null]
      );
      return res.status(201).json({ success: true, data: r.rows[0] });
    }
    res.status(201).json({ success: true, data: { po_id: req.params.poId, event_type, description, created_at: new Date() } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
