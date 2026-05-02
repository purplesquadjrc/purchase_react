const { Pool } = require('pg');

let pool = null;
let dbAvailable = false;

const createPool = () => {
  try {
    const p = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/erp_purchase',
      connectionTimeoutMillis: 3000,
      idleTimeoutMillis: 30000,
      max: 10,
    });
    p.on('error', () => {});
    return p;
  } catch (e) {
    return null;
  }
};

const initDb = async () => {
  pool = createPool();
  if (!pool) return false;
  try {
    await pool.query('SELECT 1');
    dbAvailable = true;
    console.log('✅ PostgreSQL connected');
    return true;
  } catch (e) {
    console.warn('⚠️  PostgreSQL unavailable — running with in-memory store');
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
