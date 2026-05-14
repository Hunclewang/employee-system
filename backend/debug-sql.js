const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, './db/hr-system.db');

async function debugSQL() {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync(dbPath));
  
  console.log('=== Debug SQL Queries ===\n');
  
  console.log('1. Simple SELECT from data_dicts:');
  const simpleResult = db.exec("SELECT * FROM data_dicts WHERE type = 'position' LIMIT 3");
  console.log('Rows:', simpleResult.length);
  if (simpleResult.length > 0) {
    console.log('Columns:', simpleResult[0].columns);
    simpleResult[0].values.forEach(row => console.log('  ', row));
  }
  
  console.log('\n2. Simple SELECT from users:');
  const userResult = db.exec("SELECT position FROM users WHERE status = 'active' LIMIT 3");
  console.log('Rows:', userResult.length);
  if (userResult.length > 0) {
    userResult[0].values.forEach(row => console.log('  position:', row[0]));
  }
  
  console.log('\n3. Test JOIN without WHERE:');
  const noWhereResult = db.exec(`
    SELECT pos.label, pos.value, u.position
    FROM data_dicts pos
    LEFT JOIN users u ON pos.value = u.position AND u.status = 'active'
    LIMIT 10
  `);
  console.log('Rows:', noWhereResult.length);
  if (noWhereResult.length > 0) {
    noWhereResult[0].values.forEach(row => console.log(`  label: ${row[0]}, value: ${row[1]}, user.position: ${row[2]}`));
  }
  
  console.log('\n4. Test exact value match:');
  const exactMatch = db.exec("SELECT * FROM data_dicts WHERE value = 'dev'");
  console.log('Rows with value=dev:', exactMatch.length);
  if (exactMatch.length > 0) {
    exactMatch[0].values.forEach(row => console.log('  ', row));
  }
  
  console.log('\n5. Check if position values match:');
  const posValues = db.exec("SELECT DISTINCT position FROM users WHERE position IS NOT NULL");
  console.log('Distinct positions in users:', posValues[0]?.values?.length || 0);
  if (posValues.length > 0) {
    posValues[0].values.forEach(row => {
      const exists = db.exec(`SELECT COUNT(*) FROM data_dicts WHERE type = 'position' AND value = '${row[0]}'`);
      console.log(`  ${row[0]}: exists in data_dicts = ${exists[0]?.values[0][0] > 0}`);
    });
  }
  
  db.close();
}

debugSQL();