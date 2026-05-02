const { Pool } = require('pg');

let pool = null;
let dbAvailable = false;

const createPool = () => {
  const connStr = process.env.DATABASE_URL;
  if (!connStr) return null;
  try {
    const p = new Pool({
      connectionString: connStr,
      connectionTimeoutMillis: 5000,
      idleTimeoutMillis: 30000,
      max: 10,
      ssl: connStr.includes('localhost') ? false : { rejectUnauthorized: false },
    });
    p.on('error', () => {});
    return p;
  } catch (e) {
    return null;
  }
};

const initDb = async () => {
  pool = createPool();
  if (!pool) {
    console.warn('⚠️  DATABASE_URL not set — running with in-memory store');
    return false;
  }
  try {
    await pool.query('SELECT 1');
    dbAvailable = true;
    console.log('✅ PostgreSQL connected');
    return true;
  } catch (e) {
    console.warn('⚠️  PostgreSQL unavailable — running with in-memory store:', e.message);
    dbAvailable = false;
    return false;
  }
};

const query = async (text, params) => {
  if (!dbAvailable || !pool) throw new Error('DB_UNAVAILABLE');
  return pool.query(text, params);
};

const getClient = async () => {
  if (!dbAvailable || !pool) throw new Error('DB_UNAVAILABLE');
  return pool.connect();
};

module.exports = { initDb, query, getClient, isDbAvailable: () => dbAvailable };
