/**
 * Mock External Product Service
 * This simulates the JRC Software Product Module API.
 * Replace MOCK_PRODUCTS with real JRC API calls when available.
 */
const router = require('express').Router();
const { authenticate } = require('../middleware/auth');

const MOCK_PRODUCTS = [
  { product_id: 'PRD001', product_name: 'Laptop 15.6" FHD',        brand: 'Dell',    model_number: 'Inspiron 15 3511', hsn_code: '84713010', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Laptops' },
  { product_id: 'PRD002', product_name: 'Laptop 14" IPS',           brand: 'HP',      model_number: 'Pavilion 14-ec0',  hsn_code: '84713010', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Laptops' },
  { product_id: 'PRD003', product_name: 'Desktop PC Core i5',       brand: 'Acer',    model_number: 'Aspire TC-895',    hsn_code: '84714190', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Desktops' },
  { product_id: 'PRD004', product_name: 'Workstation Tower',        brand: 'Dell',    model_number: 'Precision 3660',   hsn_code: '84714190', gst: 18, unit: 'Nos', warranty: '3 Years', category: 'Workstations' },
  { product_id: 'PRD005', product_name: '27" 4K Monitor',           brand: 'Samsung', model_number: 'U28R550UQN',      hsn_code: '85285200', gst: 18, unit: 'Nos', warranty: '3 Years', category: 'Monitors' },
  { product_id: 'PRD006', product_name: '24" FHD LED Monitor',      brand: 'HP',      model_number: 'V24i G5',         hsn_code: '85285200', gst: 18, unit: 'Nos', warranty: '3 Years', category: 'Monitors' },
  { product_id: 'PRD007', product_name: 'Wireless Mouse & Keyboard',brand: 'Lenovo',  model_number: 'KM700 Combo',     hsn_code: '84716060', gst: 18, unit: 'Set', warranty: '2 Years', category: 'Peripherals' },
  { product_id: 'PRD008', product_name: 'Mechanical Keyboard',      brand: 'Acer',    model_number: 'Predator PKW510', hsn_code: '84716060', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Peripherals' },
  { product_id: 'PRD009', product_name: 'Network Switch 24-Port',   brand: 'HP',      model_number: 'Aruba 1820-24G',  hsn_code: '85176200', gst: 18, unit: 'Nos', warranty: '3 Years', category: 'Networking' },
  { product_id: 'PRD010', product_name: 'UPS 1KVA Online',          brand: 'Samsung', model_number: 'UPRO 1000',       hsn_code: '85044090', gst: 18, unit: 'Nos', warranty: '2 Years', category: 'Power' },
  { product_id: 'PRD011', product_name: 'Laptop Sleeve 15.6"',      brand: 'Lenovo',  model_number: 'LS-2023',         hsn_code: '42021200', gst: 12, unit: 'Nos', warranty: '6 Months',category: 'Accessories' },
  { product_id: 'PRD012', product_name: 'Webcam 1080p HD',          brand: 'Acer',    model_number: 'ACR010 Pro',      hsn_code: '85258090', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Peripherals' },
  { product_id: 'PRD013', product_name: 'Server Rack 2U',           brand: 'Dell',    model_number: 'PowerEdge R350',  hsn_code: '84714190', gst: 18, unit: 'Nos', warranty: '3 Years', category: 'Servers' },
  { product_id: 'PRD014', product_name: 'Laser Printer A4',         brand: 'HP',      model_number: 'LaserJet Pro M404', hsn_code: '84433200', gst: 18, unit: 'Nos', warranty: '1 Year', category: 'Printers' },
  { product_id: 'PRD015', product_name: 'Inkjet Multifunction',     brand: 'Samsung', model_number: 'Xpress M2070',   hsn_code: '84433200', gst: 18, unit: 'Nos', warranty: '1 Year',  category: 'Printers' },
];

// GET /api/external-products  (alias — same as /mock)
router.get('/', authenticate, (req, res) => {
  const { search, brand, category } = req.query;
  let products = [...MOCK_PRODUCTS];
  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p =>
      p.product_name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.model_number.toLowerCase().includes(q)
    );
  }
  if (brand)    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  if (category) products = products.filter(p => p.category?.toLowerCase() === category.toLowerCase());
  res.json({ success: true, data: products, source: 'mock', total: products.length });
});

// GET /api/external-products/mock
router.get('/mock', authenticate, (req, res) => {
  const { search, brand, category } = req.query;
  let products = [...MOCK_PRODUCTS];

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p =>
      p.product_name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.model_number.toLowerCase().includes(q)
    );
  }
  if (brand) {
    products = products.filter(p => p.brand.toLowerCase() === brand.toLowerCase());
  }
  if (category) {
    products = products.filter(p => p.category?.toLowerCase() === category.toLowerCase());
  }

  res.json({ success: true, data: products, source: 'mock', total: products.length });
});

// GET /api/external-products/mock/:id
router.get('/mock/:id', authenticate, (req, res) => {
  const product = MOCK_PRODUCTS.find(p => p.product_id === req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
  res.json({ success: true, data: product });
});

// GET /api/external-products/brands
router.get('/brands', authenticate, (req, res) => {
  const brands = [...new Set(MOCK_PRODUCTS.map(p => p.brand))];
  res.json({ success: true, data: brands });
});

module.exports = router;
