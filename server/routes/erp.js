const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, '..', 'data', 'erp_data.json');

const ensureDataDir = () => {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

const readData = () => {
  try {
    if (fs.existsSync(DATA_FILE)) {
      return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    }
  } catch (e) {
    console.warn('ERP data read error:', e.message);
  }
  return {};
};

const writeData = (data) => {
  try {
    ensureDataDir();
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (e) {
    console.warn('ERP data write error:', e.message);
    return false;
  }
};

// GET /api/erp — return stored ERP data blob
router.get('/', (req, res) => {
  const data = readData();
  res.json({ success: true, data });
});

// PUT /api/erp — save ERP data blob
router.put('/', (req, res) => {
  const { data } = req.body;
  if (data === undefined) {
    return res.status(400).json({ success: false, message: 'Missing data field' });
  }
  const ok = writeData(data);
  if (!ok) {
    return res.status(500).json({ success: false, message: 'Failed to save data' });
  }
  res.json({ success: true, message: 'ERP data saved' });
});

module.exports = router;
