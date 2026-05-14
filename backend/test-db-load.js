const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, './db/hr-system.db');

async function testDBLoad() {
  console.log(`Database path: ${dbPath}`);
  console.log(`File exists: ${fs.existsSync(dbPath)}`);
  
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync(dbPath));
  
  console.log('\n=== Testing SQL.js direct query ===');
  
  const deptResult = db.exec(`
    SELECT d.name as department_name, COUNT(u.id) as count
    FROM departments d
    LEFT JOIN users u ON d.id = u.department_id AND u.status = "active"
    GROUP BY d.id, d.name
    ORDER BY d.sort_order
  `);
  
  console.log('Department Distribution result rows:', deptResult.length);
  if (deptResult.length > 0 && deptResult[0].values) {
    deptResult[0].values.forEach(row => {
      console.log(`  ${row[0]}: ${row[1]}`);
    });
  }
  
  console.log('\n=== Testing Position query ===');
  const posResult = db.exec(`
    SELECT pos.label, COUNT(u.id) as count
    FROM data_dicts pos
    LEFT JOIN users u ON pos.value = u.position AND u.status = "active"
    WHERE pos.type = "position"
    GROUP BY pos.value, pos.label
    ORDER BY pos.sort_order
  `);
  
  console.log('Position Distribution result rows:', posResult.length);
  if (posResult.length > 0 && posResult[0].values) {
    posResult[0].values.forEach(row => {
      console.log(`  ${row[0]}: ${row[1]}`);
    });
  }
  
  console.log('\n=== Testing with prepare().all() ===');
  const stmt = db.prepare(`
    SELECT pos.label, COUNT(u.id) as count
    FROM data_dicts pos
    LEFT JOIN users u ON pos.value = u.position AND u.status = "active"
    WHERE pos.type = "position"
    GROUP BY pos.value, pos.label
    ORDER BY pos.sort_order
  `);
  
  stmt.bind([]);
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  
  console.log('Prepared statement results:', JSON.stringify(results));
  
  db.close();
}

testDBLoad();