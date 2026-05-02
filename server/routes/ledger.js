const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

// GET /api/ledger/po - PO Ledger
router.get('/po', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT pl.*, po.po_date, po.status as po_status,
                COALESCE(SUM(pt.amount),0) as total_paid
         FROM po_ledger pl
         JOIN purchase_order po ON po.id=pl.po_id
         LEFT JOIN payment_transaction pt ON pt.po_id=pl.po_id
         GROUP BY pl.id, po.po_date, po.status
         ORDER BY pl.created_at DESC`
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/ledger/po/:poId
router.get('/po/:poId', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query('SELECT * FROM po_ledger WHERE po_id=$1', [req.params.poId]);
      return res.json({ success: true, data: r.rows[0] || null });
    }
    res.json({ success: true, data: null });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/ledger/vendor - Vendor Ledger
router.get('/vendor', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT vl.*, v.vendor_name as vname
         FROM vendor_ledger vl
         JOIN vendors v ON v.id=vl.vendor_id
         ORDER BY vl.transaction_date DESC, vl.created_at DESC`
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/ledger/vendor/:vendorId
router.get('/vendor/:vendorId', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        'SELECT * FROM vendor_ledger WHERE vendor_id=$1 ORDER BY transaction_date DESC',
        [req.params.vendorId]
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/ledger/summary
router.get('/summary', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const poSummary = await query(
        `SELECT COUNT(*) as total_pos, SUM(po_amount) as total_po_value,
                SUM(paid_amount) as total_paid, SUM(balance_amount) as total_balance
         FROM po_ledger`
      );
      const vendorSummary = await query(
        `SELECT v.vendor_name, SUM(CASE WHEN vl.transaction_type='debit' THEN vl.amount ELSE 0 END) as total_debit,
                SUM(CASE WHEN vl.transaction_type='credit' THEN vl.amount ELSE 0 END) as total_credit
         FROM vendor_ledger vl JOIN vendors v ON v.id=vl.vendor_id
         GROUP BY v.id, v.vendor_name ORDER BY total_debit DESC LIMIT 10`
      );
      return res.json({
        success: true,
        data: {
          po_summary: poSummary.rows[0],
          vendor_summary: vendorSummary.rows,
        }
      });
    }
    res.json({ success: true, data: { po_summary: {}, vendor_summary: [] } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
