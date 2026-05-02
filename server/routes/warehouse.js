const router = require('express').Router();
const { authenticate, authorize } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

let mockInwards = [];
let nextId = 1;

// GET /api/warehouse - list all inward entries
router.get('/', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT wi.*, po.po_number, po.vendor_name, po.total_amount,
                json_agg(wii.* ORDER BY wii.id) FILTER (WHERE wii.id IS NOT NULL) as items
         FROM warehouse_inward wi
         JOIN purchase_order po ON po.id=wi.po_id
         LEFT JOIN warehouse_inward_items wii ON wii.inward_id=wi.id
         GROUP BY wi.id, po.po_number, po.vendor_name, po.total_amount
         ORDER BY wi.created_at DESC`
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: mockInwards });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/warehouse/:poId - get inward for specific PO
router.get('/:poId', authenticate, async (req, res) => {
  try {
    const { poId } = req.params;
    if (isDbAvailable()) {
      const r = await query(
        `SELECT wi.*, json_agg(wii.* ORDER BY wii.id) FILTER (WHERE wii.id IS NOT NULL) as items
         FROM warehouse_inward wi
         LEFT JOIN warehouse_inward_items wii ON wii.inward_id=wi.id
         WHERE wi.po_id=$1 GROUP BY wi.id`,
        [poId]
      );
      return res.json({ success: true, data: r.rows[0] || null });
    }
    res.json({ success: true, data: mockInwards.find(w => w.po_id == poId) || null });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// POST /api/warehouse - create goods inward entry
router.post('/', authenticate, async (req, res) => {
  try {
    const { po_id, inward_date, status, notes, items = [] } = req.body;
    if (isDbAvailable()) {
      const r = await query(
        `INSERT INTO warehouse_inward (po_id,inward_date,status,notes,received_by)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [po_id, inward_date || new Date(), status || 'Pending', notes, req.user.id]
      );
      const inwardId = r.rows[0].id;
      for (const item of items) {
        await query(
          `INSERT INTO warehouse_inward_items (inward_id,po_item_id,product_name,ordered_qty,received_qty,pending_qty)
           VALUES ($1,$2,$3,$4,$5,$6)`,
          [inwardId, item.po_item_id, item.product_name, item.ordered_qty, item.received_qty, item.pending_qty]
        );
        // Update PO item received qty
        await query(
          `UPDATE purchase_order_items SET received_qty=received_qty+$1, pending_qty=GREATEST(0,quantity-received_qty-$1)
           WHERE id=$2`,
          [item.received_qty, item.po_item_id]
        );
      }
      // Update PO status if fully received
      const poItems = await query('SELECT SUM(quantity) as total, SUM(received_qty) as received FROM purchase_order_items WHERE po_id=$1', [po_id]);
      if (poItems.rows[0]) {
        const { total, received } = poItems.rows[0];
        if (parseInt(received) >= parseInt(total)) {
          await query(`UPDATE purchase_order SET status='Completed' WHERE id=$1`, [po_id]);
        } else if (parseInt(received) > 0) {
          await query(`UPDATE purchase_order SET status='Partially Received' WHERE id=$1`, [po_id]);
        }
      }
      await query(
        `INSERT INTO po_history (po_id,event_type,description,performed_by,performed_by_name)
         VALUES ($1,'Goods Inward',$2,$3,$4)`,
        [po_id, `Warehouse inward entry created - ${status}`, req.user.id, req.user.full_name]
      );
      return res.status(201).json({ success: true, data: r.rows[0] });
    }
    const ni = { id: nextId++, po_id, inward_date, status, notes, items, created_at: new Date() };
    mockInwards.push(ni);
    res.status(201).json({ success: true, data: ni });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/warehouse/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { status, notes, items } = req.body;
    if (isDbAvailable()) {
      await query('UPDATE warehouse_inward SET status=$1,notes=$2,updated_at=NOW() WHERE id=$3', [status, notes, req.params.id]);
      return res.json({ success: true });
    }
    const idx = mockInwards.findIndex(w => w.id == req.params.id);
    if (idx < 0) return res.status(404).json({ success: false, message: 'Not found' });
    mockInwards[idx] = { ...mockInwards[idx], status, notes };
    res.json({ success: true, data: mockInwards[idx] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
