const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

// In-memory tracker store
let mockTracker = {};

const buildTrackerEntry = (po) => ({
  po_id: po.id,
  po_number: po.po_number,
  vendor_id: po.vendor_id,
  vendor_name: po.vendor_name,
  total_amount: po.total_amount,
  po_date: po.po_date,
  expected_delivery: po.expected_delivery,
  po_status: po.status,
  vendor_status: 'Pending',
  warehouse_status: 'Pending',
  accounts_status: 'Pending',
  vendor_ack_date: null,
  vendor_expected_delivery: null,
  warehouse_inward_date: null,
  payment_schedule: [],
  last_updated: new Date(),
});

// GET /api/purchase-tracker
router.get('/', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT po.id as po_id, po.po_number, po.vendor_id, po.vendor_name, po.total_amount, po.po_date, po.expected_delivery, po.status as po_status,
                COALESCE(va.status,'Pending') as vendor_status, va.acknowledged_date as vendor_ack_date, va.expected_delivery_date as vendor_expected_delivery, va.notes as vendor_notes,
                COALESCE(wi.status,'Pending') as warehouse_status, wi.inward_date as warehouse_inward_date, wi.notes as warehouse_notes,
                json_agg(DISTINCT jsonb_build_object('id',ps.id,'type',ps.schedule_type,'label',ps.label,'amount',ps.amount,'due_date',ps.due_date,'paid_date',ps.paid_date,'status',ps.status))
                  FILTER (WHERE ps.id IS NOT NULL) as payment_schedule
         FROM purchase_order po
         LEFT JOIN vendor_acknowledgement va ON va.po_id=po.id
         LEFT JOIN warehouse_inward wi ON wi.po_id=po.id
         LEFT JOIN payment_schedule ps ON ps.po_id=po.id
         WHERE po.status != 'Cancelled'
         GROUP BY po.id, va.status, va.acknowledged_date, va.expected_delivery_date, va.notes, wi.status, wi.inward_date, wi.notes
         ORDER BY po.created_at DESC`
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: [] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/purchase-tracker/:poId/vendor-status
router.put('/:poId/vendor-status', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    const { status, acknowledged_date, expected_delivery_date, notes } = req.body;
    if (isDbAvailable()) {
      await query(
        `INSERT INTO vendor_acknowledgement (po_id, status, acknowledged_date, expected_delivery_date, notes)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (po_id) DO UPDATE SET status=$2, acknowledged_date=$3, expected_delivery_date=$4, notes=$5, updated_at=NOW()`,
        [poId, status, acknowledged_date, expected_delivery_date, notes]
      );
      await query(
        `INSERT INTO po_history (po_id, event_type, description, performed_by, performed_by_name)
         VALUES ($1,'Vendor Status Updated',$2,$3,$4)`,
        [poId, `Vendor status set to ${status}`, req.user.id, req.user.full_name]
      );
      return res.json({ success: true });
    }
    if (!mockTracker[poId]) mockTracker[poId] = {};
    mockTracker[poId].vendor_status = status;
    mockTracker[poId].vendor_ack_date = acknowledged_date;
    mockTracker[poId].vendor_expected_delivery = expected_delivery_date;
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/purchase-tracker/:poId/warehouse-status
router.put('/:poId/warehouse-status', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    const { status, inward_date, notes, items } = req.body;
    if (isDbAvailable()) {
      const existing = await query('SELECT id FROM warehouse_inward WHERE po_id=$1', [poId]);
      let inwardId;
      if (existing.rows.length) {
        await query('UPDATE warehouse_inward SET status=$1,inward_date=$2,notes=$3,updated_at=NOW() WHERE po_id=$4', [status, inward_date, notes, poId]);
        inwardId = existing.rows[0].id;
      } else {
        const ins = await query(
          'INSERT INTO warehouse_inward (po_id,status,inward_date,notes,received_by) VALUES ($1,$2,$3,$4,$5) RETURNING id',
          [poId, status, inward_date||new Date(), notes, req.user.id]
        );
        inwardId = ins.rows[0].id;
      }
      if (items && items.length) {
        for (const item of items) {
          await query(
            `INSERT INTO warehouse_inward_items (inward_id,po_item_id,product_name,ordered_qty,received_qty,pending_qty)
             VALUES ($1,$2,$3,$4,$5,$6)
             ON CONFLICT DO NOTHING`,
            [inwardId, item.po_item_id, item.product_name, item.ordered_qty, item.received_qty, item.pending_qty]
          );
        }
      }
      await query(
        `INSERT INTO po_history (po_id,event_type,description,performed_by,performed_by_name)
         VALUES ($1,'Warehouse Status Updated',$2,$3,$4)`,
        [poId, `Warehouse status set to ${status}`, req.user.id, req.user.full_name]
      );
      return res.json({ success: true });
    }
    if (!mockTracker[poId]) mockTracker[poId] = {};
    mockTracker[poId].warehouse_status = status;
    mockTracker[poId].warehouse_inward_date = inward_date;
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/purchase-tracker/:poId/accounts-status
router.put('/:poId/accounts-status', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    const { payment_schedule } = req.body;
    if (isDbAvailable()) {
      for (const ps of (payment_schedule || [])) {
        if (ps.id) {
          await query(
            'UPDATE payment_schedule SET status=$1,paid_date=$2,updated_at=NOW() WHERE id=$3',
            [ps.status, ps.paid_date, ps.id]
          );
        } else {
          await query(
            `INSERT INTO payment_schedule (po_id,schedule_type,label,percentage,amount,due_date,paid_date,status,notes)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
            [poId, ps.schedule_type||'full', ps.label, ps.percentage||0, ps.amount||0, ps.due_date, ps.paid_date, ps.status||'Pending', ps.notes]
          );
        }
        if (ps.status === 'Paid') {
          await query(
            `INSERT INTO payment_transaction (po_id,schedule_id,amount,payment_date,notes,created_by)
             VALUES ($1,$2,$3,$4,$5,$6)`,
            [poId, ps.id, ps.amount||0, ps.paid_date||new Date(), `Payment for ${ps.label||'schedule'}`, req.user.id]
          );
          // Update po_ledger
          await query(
            `UPDATE po_ledger SET paid_amount=paid_amount+$1,balance_amount=po_amount-(paid_amount+$1),last_updated=NOW()
             WHERE po_id=$2`,
            [ps.amount||0, poId]
          );
          // Vendor ledger credit
          await query(
            `INSERT INTO vendor_ledger (vendor_id,vendor_name,po_id,transaction_type,amount,description)
             SELECT vendor_id,vendor_name,$1,'credit',$2,$3 FROM purchase_order WHERE id=$1`,
            [poId, ps.amount||0, `Payment - ${ps.label||'schedule'}`]
          );
        }
      }
      await query(
        `INSERT INTO po_history (po_id,event_type,description,performed_by,performed_by_name)
         VALUES ($1,'Payment Updated','Payment schedule updated',$2,$3)`,
        [poId, req.user.id, req.user.full_name]
      );
      return res.json({ success: true });
    }
    if (!mockTracker[poId]) mockTracker[poId] = {};
    mockTracker[poId].payment_schedule = payment_schedule;
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
