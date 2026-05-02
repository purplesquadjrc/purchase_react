const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

// In-memory store fallback
let mockVendors = [
  { id: 1, vendor_code:'VEN001', vendor_name:'Acer India Pvt Ltd',        contact_person:'Suresh Kumar', phone:'9876543210', email:'suresh@acer.com',        address:'12 MG Road, Whitefield', city:'Bengaluru', state:'Karnataka',   pincode:'560066', gst_number:'29AAACA1234B1Z5', payment_terms:'Credit', credit_days:30, credit_limit:500000, is_active:true },
  { id: 2, vendor_code:'VEN002', vendor_name:'HP Enterprise India',       contact_person:'Meena Pillai', phone:'9876543211', email:'meena@hpenterprise.com', address:'45 Anna Salai',          city:'Chennai',   state:'Tamil Nadu',  pincode:'600002', gst_number:'33AABCH5678C2Z6', payment_terms:'Advance',credit_days:0,  credit_limit:300000, is_active:true },
  { id: 3, vendor_code:'VEN003', vendor_name:'Dell Technologies India',   contact_person:'Amit Joshi',   phone:'9876543212', email:'amit@dell.com',           address:'78 Baner Road',          city:'Pune',      state:'Maharashtra', pincode:'411045', gst_number:'27AABCD2345E3Z7', payment_terms:'Hybrid', credit_days:15, credit_limit:750000, is_active:true },
  { id: 4, vendor_code:'VEN004', vendor_name:'Lenovo India Pvt Ltd',      contact_person:'Pooja Singh',  phone:'9876543213', email:'pooja@lenovo.com',        address:'23 Connaught Place',     city:'New Delhi', state:'Delhi',       pincode:'110001', gst_number:'07AAACL3456F4Z8', payment_terms:'Credit', credit_days:45, credit_limit:400000, is_active:true },
  { id: 5, vendor_code:'VEN005', vendor_name:'Samsung India Electronics', contact_person:'Vikram Rao',   phone:'9876543214', email:'vikram@samsung.com',      address:'56 Hitech City',         city:'Hyderabad', state:'Telangana',   pincode:'500081', gst_number:'36AABCS4567G5Z9', payment_terms:'Credit', credit_days:30, credit_limit:600000, is_active:true },
];
let nextId = 6;

const getAll = async () => {
  if (isDbAvailable()) {
    const r = await query('SELECT * FROM vendors ORDER BY vendor_name');
    return r.rows;
  }
  return mockVendors;
};

// GET /api/vendors
router.get('/', authenticate, async (req, res) => {
  try {
    const vendors = await getAll();
    res.json({ success: true, data: vendors });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// GET /api/vendors/:id
router.get('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      const r = await query('SELECT * FROM vendors WHERE id=$1', [req.params.id]);
      if (!r.rows.length) return res.status(404).json({ success:false, message:'Not found' });
      return res.json({ success:true, data:r.rows[0] });
    }
    const v = mockVendors.find(v => v.id == req.params.id);
    if (!v) return res.status(404).json({ success:false, message:'Not found' });
    res.json({ success:true, data:v });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// POST /api/vendors
router.post('/', authenticate, async (req, res) => {
  try {
    const d = req.body;
    if (isDbAvailable()) {
      const r = await query(
        `INSERT INTO vendors (vendor_code,vendor_name,contact_person,phone,email,address,city,state,pincode,gst_number,pan_number,payment_terms,credit_days,credit_limit)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING *`,
        [d.vendor_code||`VEN${Date.now()}`,d.vendor_name,d.contact_person,d.phone,d.email,d.address,d.city,d.state,d.pincode,d.gst_number,d.pan_number,d.payment_terms||'Credit',d.credit_days||30,d.credit_limit||0]
      );
      return res.status(201).json({ success:true, data:r.rows[0] });
    }
    const nv = { ...d, id:nextId++, vendor_code:d.vendor_code||`VEN${Date.now()}`, is_active:true };
    mockVendors.push(nv);
    res.status(201).json({ success:true, data:nv });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// PUT /api/vendors/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const d = req.body; const id = req.params.id;
    if (isDbAvailable()) {
      const r = await query(
        `UPDATE vendors SET vendor_name=$1,contact_person=$2,phone=$3,email=$4,address=$5,city=$6,state=$7,pincode=$8,gst_number=$9,payment_terms=$10,credit_days=$11,credit_limit=$12,is_active=$13,updated_at=NOW()
         WHERE id=$14 RETURNING *`,
        [d.vendor_name,d.contact_person,d.phone,d.email,d.address,d.city,d.state,d.pincode,d.gst_number,d.payment_terms,d.credit_days,d.credit_limit,d.is_active!==false,id]
      );
      if (!r.rows.length) return res.status(404).json({ success:false, message:'Not found' });
      return res.json({ success:true, data:r.rows[0] });
    }
    const idx = mockVendors.findIndex(v=>v.id==id);
    if (idx<0) return res.status(404).json({ success:false, message:'Not found' });
    mockVendors[idx] = { ...mockVendors[idx], ...d };
    res.json({ success:true, data:mockVendors[idx] });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// DELETE /api/vendors/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      await query('UPDATE vendors SET is_active=FALSE WHERE id=$1', [req.params.id]);
      return res.json({ success:true, message:'Vendor deactivated' });
    }
    mockVendors = mockVendors.filter(v=>v.id!=req.params.id);
    res.json({ success:true, message:'Deleted' });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

module.exports = router;
