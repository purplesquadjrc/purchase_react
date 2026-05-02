const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const { query, isDbAvailable } = require('../config/db');

let mockMappings = [
  { id:1,  vendor_id:1, vendor_name:'Acer India Pvt Ltd',        brand_name:'Acer',     availability:'Available', lead_time_days:7,  moq:1, vendor_price:0, is_preferred:true,  status:'Active' },
  { id:2,  vendor_id:1, vendor_name:'Acer India Pvt Ltd',        brand_name:'Asus',     availability:'Available', lead_time_days:10, moq:1, vendor_price:0, is_preferred:false, status:'Active' },
  { id:3,  vendor_id:2, vendor_name:'HP Enterprise India',       brand_name:'HP',       availability:'Available', lead_time_days:5,  moq:1, vendor_price:0, is_preferred:true,  status:'Active' },
  { id:4,  vendor_id:2, vendor_name:'HP Enterprise India',       brand_name:'HPE',      availability:'Available', lead_time_days:14, moq:1, vendor_price:0, is_preferred:false, status:'Active' },
  { id:5,  vendor_id:3, vendor_name:'Dell Technologies India',   brand_name:'Dell',     availability:'Available', lead_time_days:7,  moq:1, vendor_price:0, is_preferred:true,  status:'Active' },
  { id:6,  vendor_id:3, vendor_name:'Dell Technologies India',   brand_name:'Alienware',availability:'Available', lead_time_days:14, moq:1, vendor_price:0, is_preferred:false, status:'Active' },
  { id:7,  vendor_id:4, vendor_name:'Lenovo India Pvt Ltd',      brand_name:'Lenovo',   availability:'Available', lead_time_days:7,  moq:1, vendor_price:0, is_preferred:true,  status:'Active' },
  { id:8,  vendor_id:4, vendor_name:'Lenovo India Pvt Ltd',      brand_name:'IBM',      availability:'On Request',lead_time_days:21, moq:5, vendor_price:0, is_preferred:false, status:'Active' },
  { id:9,  vendor_id:5, vendor_name:'Samsung India Electronics', brand_name:'Samsung',  availability:'Available', lead_time_days:7,  moq:1, vendor_price:0, is_preferred:true,  status:'Active' },
  { id:10, vendor_id:5, vendor_name:'Samsung India Electronics', brand_name:'Sony',     availability:'Available', lead_time_days:10, moq:1, vendor_price:0, is_preferred:false, status:'Active' },
];
let nextId = 11;

// GET /api/vendor-brand-mapping
router.get('/', authenticate, async (req, res) => {
  try {
    const { vendor_id, brand } = req.query;
    if (isDbAvailable()) {
      let sql = `SELECT vbm.*, v.vendor_name FROM vendor_brand_mapping vbm
                 JOIN vendors v ON v.id=vbm.vendor_id WHERE 1=1`;
      const params = [];
      if (vendor_id) { params.push(vendor_id); sql += ` AND vbm.vendor_id=$${params.length}`; }
      if (brand)     { params.push(brand);     sql += ` AND LOWER(vbm.brand_name)=LOWER($${params.length})`; }
      sql += ' ORDER BY vbm.is_preferred DESC, vbm.brand_name';
      const r = await query(sql, params);
      return res.json({ success:true, data:r.rows });
    }
    let data = [...mockMappings];
    if (vendor_id) data = data.filter(m => m.vendor_id == vendor_id);
    if (brand)     data = data.filter(m => m.brand_name.toLowerCase() === brand.toLowerCase());
    res.json({ success:true, data });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// GET /api/vendor-brand-mapping/by-brand/:brand — get vendors for a brand
router.get('/by-brand/:brand', authenticate, async (req, res) => {
  try {
    const brand = req.params.brand;
    if (isDbAvailable()) {
      const r = await query(
        `SELECT vbm.*, v.vendor_name, v.contact_person, v.phone, v.email, v.payment_terms, v.credit_days
         FROM vendor_brand_mapping vbm JOIN vendors v ON v.id=vbm.vendor_id
         WHERE LOWER(vbm.brand_name)=LOWER($1) AND vbm.status='Active' AND v.is_active=TRUE
         ORDER BY vbm.is_preferred DESC, vbm.lead_time_days`,
        [brand]
      );
      return res.json({ success:true, data:r.rows });
    }
    const data = mockMappings
      .filter(m => m.brand_name.toLowerCase()===brand.toLowerCase() && m.status==='Active')
      .sort((a,b) => b.is_preferred - a.is_preferred);
    res.json({ success:true, data });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// POST /api/vendor-brand-mapping
router.post('/', authenticate, async (req, res) => {
  try {
    const d = req.body;
    if (isDbAvailable()) {
      const r = await query(
        `INSERT INTO vendor_brand_mapping (vendor_id,brand_name,availability,lead_time_days,moq,vendor_price,is_preferred,status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
        [d.vendor_id,d.brand_name,d.availability||'Available',d.lead_time_days||7,d.moq||1,d.vendor_price||0,d.is_preferred||false,d.status||'Active']
      );
      return res.status(201).json({ success:true, data:r.rows[0] });
    }
    const nm = { ...d, id:nextId++, status:d.status||'Active' };
    mockMappings.push(nm);
    res.status(201).json({ success:true, data:nm });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// PUT /api/vendor-brand-mapping/:id
router.put('/:id', authenticate, async (req, res) => {
  try {
    const d = req.body; const id = req.params.id;
    if (isDbAvailable()) {
      const r = await query(
        `UPDATE vendor_brand_mapping SET brand_name=$1,availability=$2,lead_time_days=$3,moq=$4,vendor_price=$5,is_preferred=$6,status=$7,updated_at=NOW()
         WHERE id=$8 RETURNING *`,
        [d.brand_name,d.availability,d.lead_time_days,d.moq,d.vendor_price,d.is_preferred,d.status,id]
      );
      if (!r.rows.length) return res.status(404).json({ success:false, message:'Not found' });
      return res.json({ success:true, data:r.rows[0] });
    }
    const idx = mockMappings.findIndex(m=>m.id==id);
    if (idx<0) return res.status(404).json({ success:false, message:'Not found' });
    mockMappings[idx] = { ...mockMappings[idx], ...d };
    res.json({ success:true, data:mockMappings[idx] });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

// DELETE /api/vendor-brand-mapping/:id
router.delete('/:id', authenticate, async (req, res) => {
  try {
    if (isDbAvailable()) {
      await query('DELETE FROM vendor_brand_mapping WHERE id=$1', [req.params.id]);
      return res.json({ success:true });
    }
    mockMappings = mockMappings.filter(m=>m.id!=req.params.id);
    res.json({ success:true });
  } catch (e) { res.status(500).json({ success:false, message:e.message }); }
});

module.exports = router;
