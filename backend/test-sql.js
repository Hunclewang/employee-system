const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, './db/hr-system.db');

async function testSQL() {
  try {
    console.log('Initializing sql.js...');
    const SQL = await initSqlJs();
    console.log('sql.js initialized');
    
    if (fs.existsSync(dbPath)) {
      console.log('Loading database file...');
      const fileBuffer = fs.readFileSync(dbPath);
      const db = new SQL.Database(fileBuffer);
      console.log('Database loaded');
      
      const result = db.exec('SELECT COUNT(*) as count FROM departments');
      console.log('Department count:', result[0].values[0][0]);
      
      const users = db.exec('SELECT username, name, role FROM users LIMIT 5');
      console.log('Users:', users[0].values);
      
      db.close();
    } else {
      console.log('Database file not found:', dbPath);
    }
  } catch (error) {
    console.error('SQL error:', error.message);
    console.error(error.stack);
  }
}

testSQL();