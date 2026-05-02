const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query, isDbAvailable } = require('../config/db');

// In-memory user store (used when DB is unavailable)
const MOCK_USERS = [
  { id: 1, username: 'admin',     password: 'admin123',     full_name: 'System Administrator', role: 'admin',             email: 'admin@jrc.com' },
  { id: 2, username: 'purchase',  password: 'purchase123',  full_name: 'Priya Sharma',          role: 'purchase_manager',  email: 'purchase@jrc.com' },
  { id: 3, username: 'warehouse', password: 'warehouse123', full_name: 'Rahul Verma',           role: 'warehouse_manager', email: 'warehouse@jrc.com' },
  { id: 4, username: 'accounts',  password: 'accounts123',  full_name: 'Anita Patel',           role: 'accounts_manager',  email: 'accounts@jrc.com' },
];

const JWT_SECRET = process.env.JWT_SECRET || 'purchase_jwt_secret_2024';
const JWT_EXPIRES = process.env.JWT_EXPIRES_IN || '24h';

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }

    let user = null;

    if (isDbAvailable()) {
      const result = await query('SELECT * FROM users WHERE username = $1 AND is_active = TRUE', [username]);
      if (result.rows.length > 0) {
        const dbUser = result.rows[0];
        const valid = await bcrypt.compare(password, dbUser.password_hash);
        if (valid) user = dbUser;
      }
    } else {
      // Fallback to mock users
      const found = MOCK_USERS.find(u => u.username === username && u.password === password);
      if (found) user = found;
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid username or password' });
    }

    const payload = {
      id: user.id,
      username: user.username,
      full_name: user.full_name,
      role: user.role,
      email: user.email,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES });

    res.json({
      success: true,
      token,
      user: payload,
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Login failed' });
  }
});

// GET /api/auth/me
router.get('/me', (req, res) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token' });
  }
  try {
    const decoded = jwt.verify(header.split(' ')[1], JWT_SECRET);
    res.json({ success: true, user: decoded });
  } catch {
    res.status(401).json({ success: false, message: 'Invalid token' });
  }
});

module.exports = router;
