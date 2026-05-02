const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, getClient, isDbAvailable } = require('../config/db');

let mockPRs = [];
let prCounter = 1;
const genPRNum = () => `PR-${new Date().getFullYear()}-${String(prCounter++).padStart(4,'0')}`;

// GET /api/purchase-requests
router.get('/', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT pr.*, u.full_name as requested_by_name,
                json_agg(pri.* ORDER BY pri.id) FILTER (WHERE pri.id IS NOT NULL) as items
         FROM purchase_request pr
         LEFT JOIN users u ON u.id=pr.requested_by
         LEFT JOIN purchase_request_items pri ON pri.pr_id=pr.id
         GROUP BY pr.id, u.full_name ORDER BY pr.created_at DESC`
      );
      return res.json({ success:true, data:r.rows });
    }
    res.json({ success:true, data:mockPRs.slice().reverse() });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// GET /api/purchase-requests/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query(
        `SELECT pr.*, json_agg(pri.* ORDER BY pri.id) FILTER (WHERE pri.id IS NOT NULL) as items
         FROM purchase_request pr
         LEFT JOIN purchase_request_items pri ON pri.pr_id=pr.id
         WHERE pr.id=$1 GROUP BY pr.id`,
        [req.params.id]
      );
      if (!r.rows.length) return res.status(404).json({ success:false, message:'Not found' });
      return res.json({ success:true, data:r.rows[0] });
    }
    const pr = mockPRs.find(p=>p.id==req.params.id);
    if (!pr) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data:pr });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// POST /api/purchase-requests
router.post('/', authenticate, async (req, res) => {
  try {
    const { vendor_id, vendor_name, required_date, notes, billing_address, shipping_address, items=[] } = req.body;
    if (isDbAvailable()) {
      const client = await getClient();
      try {
        await client.query('BEGIN');
        const prNum = genPRNum();
        const pr = await client.query(
          `INSERT INTO purchase_request (pr_number,requested_by,vendor_id,vendor_name,required_date,notes,billing_address,shipping_address,status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'Open') RETURNING *`,
          [prNum,req.user.id,vendor_id,vendor_name,required_date,notes,billing_address,shipping_address]
        );
        const prId = pr.rows[0].id;
        for (const item of items) {
          await client.query(
            `INSERT INTO purchase_request_items (pr_id,product_id,product_name,brand,model_number,hsn_code,gst_percent,unit,warranty,requested_qty,pending_qty,unit_price)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10,$11)`,
            [prId,item.product_id,item.product_name,item.brand,item.model_number,item.hsn_code,item.gst||18,item.unit||'Nos',item.warranty,item.quantity||1,item.unit_price||0]
          );
        }
        await client.query('COMMIT');
        return res.status(201).json({ success:true, data:{ ...pr.rows[0], items } });
      } catch(e) { await client.query('ROLLBACK'); throw e; }
      finally { client.release(); }
    }
    // Mock
    const prNum = genPRNum();
    const pr = { id:mockPRs.length+1, pr_number:prNum, vendor_id, vendor_name, required_date, notes, billing_address, shipping_address, status:'Open', items, requested_by:req.user.id, created_at:new Date() };
    mockPRs.push(pr);
    res.status(201).json({ success:true, data:pr });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// PUT /api/purchase-requests/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const { status, notes, required_date } = req.body; const id=req.params.id;
    if (isDbAvailable()) {
      const r = await query(
        'UPDATE purchase_request SET status=COALESCE($1,status),notes=COALESCE($2,notes),required_date=COALESCE($3,required_date),updated_at=NOW() WHERE id=$4 RETURNING *',
        [status,notes,required_date,id]
      );
      if (!r.rows.length) return res.status(404).json({ success:false, message:'Not found' });
      return res.json({ success:true, data:r.rows[0] });
    }
    const idx=mockPRs.findIndex(p=>p.id==id);
    if (idx<0) return res.status(404).json({ success:false, message:'Not found' });
    mockPRs[idx]={ ...mockPRs[idx], ...req.body };
    res.json({ success:true, data:mockPRs[idx] });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// DELETE /api/purchase-requests/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      await query('UPDATE purchase_request SET status=\'Cancelled\' WHERE id=$1', [req.params.id]);
      return res.json({ success:true });
    }
    mockPRs=mockPRs.filter(p=>p.id!=req.params.id);
    res.json({ success:true });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

module.exports = router;
