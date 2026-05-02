const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, getClient, isDbAvailable } = require('../config/db');

let mockPOs = [];
let poCounter = 1;
const genPONum = () => `PO-${new Date().getFullYear()}-${String(poCounter++).padStart(4,'0')}`;

// GET /api/purchase-orders
router.get('/', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT po.*, json_agg(poi.* ORDER BY poi.id) FILTER (WHERE poi.id IS NOT NULL) as items
         FROM purchase_order po
         LEFT JOIN purchase_order_items poi ON poi.po_id=po.id
         GROUP BY po.id ORDER BY po.created_at DESC`
      );
      return res.json({ success: true, data: r.rows });
    }
    res.json({ success: true, data: mockPOs.slice().reverse() });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/purchase-orders/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT po.*, json_agg(poi.* ORDER BY poi.id) FILTER (WHERE poi.id IS NOT NULL) as items
         FROM purchase_order po
         LEFT JOIN purchase_order_items poi ON poi.po_id=po.id
         WHERE po.id=$1 GROUP BY po.id`,
        [req.params.id]
      );
      if (!r.rows.length) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, data: r.rows[0] });
    }
    const po = mockPOs.find(p => p.id == req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: po });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// POST /api/purchase-orders
router.post('/', authenticate, async (req, res) => {
  try {
    const d = req.body;
    const {
      pr_id, pr_number, vendor_id, vendor_name, vendor_address, vendor_gst,
      billing_address, shipping_address, po_date, expected_delivery,
      payment_terms_type, payment_terms_days, payment_terms_notes,
      subtotal, tax_amount, discount_amount, total_amount,
      sent_to_vendor, sent_to_warehouse, sent_to_accounts, notes,
      items = []
    } = d;

    const poNum = genPONum();

    if (isDbAvailable()) {
      const client = await getClient();
      try {
        await client.query('BEGIN');
        const poRes = await client.query(
          `INSERT INTO purchase_order (po_number,pr_id,pr_number,vendor_id,vendor_name,vendor_address,vendor_gst,billing_address,shipping_address,po_date,expected_delivery,payment_terms_type,payment_terms_days,payment_terms_notes,subtotal,tax_amount,discount_amount,total_amount,sent_to_vendor,sent_to_warehouse,sent_to_accounts,notes,status,created_by)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,'Generated',$23) RETURNING *`,
          [poNum,pr_id,pr_number,vendor_id,vendor_name,vendor_address,vendor_gst,billing_address,shipping_address,po_date||new Date(),expected_delivery,payment_terms_type||'Credit',payment_terms_days||30,payment_terms_notes,subtotal||0,tax_amount||0,discount_amount||0,total_amount||0,sent_to_vendor||false,sent_to_warehouse||false,sent_to_accounts||false,notes,req.user.id]
        );
        const poId = poRes.rows[0].id;
        for (const item of items) {
          const taxable = (item.unit_price||0) * (item.quantity||1) * (1 - (item.discount_percent||0)/100);
          const tax = taxable * (item.gst_percent||18) / 100;
          await client.query(
            `INSERT INTO purchase_order_items (po_id,product_id,product_name,brand,model_number,hsn_code,gst_percent,unit,warranty,quantity,unit_price,discount_percent,taxable_amount,tax_amount,total_amount,pending_qty)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$10)`,
            [poId,item.product_id,item.product_name,item.brand,item.model_number,item.hsn_code,item.gst_percent||18,item.unit||'Nos',item.warranty,item.quantity||1,item.unit_price||0,item.discount_percent||0,taxable,tax,taxable+tax]
          );
        }
        // Create PO Ledger entry
        await client.query(
          `INSERT INTO po_ledger (po_id,po_number,vendor_id,vendor_name,po_amount,paid_amount,balance_amount,status)
           VALUES ($1,$2,$3,$4,$5,0,$5,'Open')`,
          [poId,poNum,vendor_id,vendor_name,total_amount||0]
        );
        // Vendor ledger debit
        await client.query(
          `INSERT INTO vendor_ledger (vendor_id,vendor_name,po_id,po_number,transaction_type,amount,balance,description)
           VALUES ($1,$2,$3,$4,'debit',$5,$5,$6)`,
          [vendor_id,vendor_name,poId,poNum,total_amount||0,`PO ${poNum} created`]
        );
        // PO History
        await client.query(
          `INSERT INTO po_history (po_id,po_number,event_type,description,performed_by,performed_by_name)
           VALUES ($1,$2,'PO Created','Purchase Order created',$3,$4)`,
          [poId,poNum,req.user.id,req.user.full_name]
        );
        await client.query('COMMIT');
        return res.status(201).json({ success: true, data: { ...poRes.rows[0], items } });
      } catch (e) { await client.query('ROLLBACK'); throw e; }
      finally { client.release(); }
    }

    // Mock
    const po = {
      id: mockPOs.length + 1, po_number: poNum, pr_id, pr_number, vendor_id, vendor_name,
      vendor_address, vendor_gst, billing_address, shipping_address,
      po_date: po_date || new Date(), expected_delivery, payment_terms_type, payment_terms_days,
      subtotal, tax_amount, discount_amount, total_amount,
      sent_to_vendor, sent_to_warehouse, sent_to_accounts, notes,
      status: 'Generated', items, created_by: req.user.id, created_at: new Date()
    };
    mockPOs.push(po);
    res.status(201).json({ success: true, data: po });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// PUT /api/purchase-orders/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const id = req.params.id;
    const d = req.body;
    if (isDbAvailable()) {
      const fields = [];
      const vals = [];
      let i = 1;
      const allowed = ['status','sent_to_vendor','sent_to_warehouse','sent_to_accounts','notes','expected_delivery'];
      for (const key of allowed) {
        if (d[key] !== undefined) { fields.push(`${key}=$${i++}`); vals.push(d[key]); }
      }
      fields.push(`updated_at=NOW()`);
      vals.push(id);
      const r = await query(`UPDATE purchase_order SET ${fields.join(',')} WHERE id=$${i} RETURNING *`, vals);
      if (!r.rows.length) return res.status(404).json({ success: false, message: 'Not found' });
      return res.json({ success: true, data: r.rows[0] });
    }
    const idx = mockPOs.findIndex(p => p.id == id);
    if (idx < 0) return res.status(404).json({ success: false, message: 'Not found' });
    mockPOs[idx] = { ...mockPOs[idx], ...d };
    res.json({ success: true, data: mockPOs[idx] });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// DELETE /api/purchase-orders/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      await query(`UPDATE purchase_order SET status='Cancelled' WHERE id=$1`, [req.params.id]);
      return res.json({ success: true });
    }
    mockPOs = mockPOs.filter(p => p.id != req.params.id);
    res.json({ success: true });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
