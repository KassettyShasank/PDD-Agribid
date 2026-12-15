const fs = require('fs');
const path = require('path');
const mysql = require('../node_modules/mysql2/promise');

async function main() {
  const rootDir = path.resolve(__dirname, '..', '..');
  const schemaSql = fs.readFileSync(path.join(rootDir, 'database', 'schema.sql'), 'utf8');
  const seedSql = fs.readFileSync(path.join(rootDir, 'database', 'seed.sql'), 'utf8');

  const conn = await mysql.createConnection({
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    await conn.query(schemaSql);
    await conn.query(seedSql);
    console.log('MySQL schema and seed initialized successfully.');
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});
