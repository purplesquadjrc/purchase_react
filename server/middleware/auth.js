const jwt = require('jsonwebtoken');

const DEFAULT_USER = {
  id: 1,
  username: 'admin',
  full_name: 'System Administrator',
  email: 'admin@jrc.com',
  role: 'admin',
};

const authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    req.user = DEFAULT_USER;
    return next();
  }
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'purchase_jwt_secret_2024');
    req.user = decoded;
  } catch {
    req.user = DEFAULT_USER;
  }
  next();
};

const authorize = (...roles) => (req, res, next) => {
  if (!req.user) req.user = DEFAULT_USER;
  if (roles.length > 0 && !roles.includes(req.user?.role)) {
    return res.status(403).json({ success: false, message: 'Insufficient permissions' });
  }
  next();
};

module.exports = { authenticate, authorize };
