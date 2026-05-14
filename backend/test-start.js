const { initDB } = require('./src/db/init');

async function testStart() {
  try {
    console.log('Testing DB initialization...');
    const db = await initDB();
    console.log('DB initialized successfully');
    
    const result = db.exec('SELECT COUNT(*) as count FROM departments');
    console.log('Departments count:', result[0].values[0][0]);
    
    const depts = db.exec('SELECT * FROM departments');
    console.log('Departments:', depts[0].values.map(r => r[1]));
    
  } catch (error) {
    console.error('Error:', error.message);
    console.error(error.stack);
  }
}

testStart();