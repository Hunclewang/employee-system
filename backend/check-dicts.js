const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, './db/hr-system.db');

async function checkDicts() {
  const SQL = await initSqlJs();
  const db = new SQL.Database(fs.readFileSync(dbPath));
  
  console.log('=== Checking data_dicts ===');
  
  const positions = db.exec("SELECT * FROM data_dicts WHERE type = 'position'");
  console.log('\nPositions:', positions.length);
  if (positions.length > 0) {
    positions[0].values.forEach(row => {
      console.log(`  id: ${row[0]}, value: ${row[2]}, label: ${row[3]}`);
    });
  }
  
  const levels = db.exec("SELECT * FROM data_dicts WHERE type = 'level'");
  console.log('\nLevels:', levels.length);
  if (levels.length > 0) {
    levels[0].values.forEach(row => {
      console.log(`  id: ${row[0]}, value: ${row[2]}, label: ${row[3]}`);
    });
  }
  
  console.log('\n=== Checking users positions ===');
  const userPositions = db.exec("SELECT position, COUNT(*) as count FROM users WHERE status = 'active' GROUP BY position");
  console.log('User positions:', userPositions.length);
  if (userPositions.length > 0) {
    userPositions[0].values.forEach(row => {
      console.log(`  position: ${row[0]}, count: ${row[1]}`);
    });
  }
  
  console.log('\n=== Test JOIN query ===');
  const joinResult = db.exec(`
    SELECT pos.label, COUNT(u.id) as count
    FROM data_dicts pos
    LEFT JOIN users u ON pos.value = u.position AND u.status = 'active'
    WHERE pos.type = 'position'
    GROUP BY pos.value, pos.label
    ORDER BY pos.sort_order
  `);
  console.log('Join result:', joinResult.length);
  if (joinResult.length > 0) {
    joinResult[0].values.forEach(row => {
      console.log(`  label: ${row[0]}, count: ${row[1]}`);
    });
  }
  
  db.close();
}

checkDicts();