const express = require('express');
const cors = require('cors');
const http = require('http');
const { initDB, saveDB } = require('./src/db/init');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

let db;

const startServer = async () => {
  try {
    console.log('[DEBUG] Initializing DB...');
    db = await initDB();
    global.db = db;
    global.saveDB = saveDB;

    const authRoutes = require('./src/routes/auth');
    const userRoutes = require('./src/routes/users');
    const departmentRoutes = require('./src/routes/departments');
    const dataDictRoutes = require('./src/routes/dataDicts');
    const employeeRoutes = require('./src/routes/employeeRoutes');
    const approvalRoutes = require('./src/routes/approvals');
    const dashboardRoutes = require('./src/routes/dashboard');

    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/departments', departmentRoutes);
    app.use('/api/data-dicts', dataDictRoutes);
    app.use('/api/employees', employeeRoutes);
    app.use('/api/approvals', approvalRoutes);
    app.use('/api/dashboard', dashboardRoutes);

    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`HR System Backend running on http://localhost:${PORT}`);
      
      setTimeout(() => {
        runTests();
      }, 1000);
    });
  } catch (error) {
    console.error('Server start error:', error.message);
    process.exit(1);
  }
};

async function runTests() {
  console.log('\n=== Running Integration Tests ===\n');
  
  await testHealth();
  await testLogin();
  await testEmployees();
  await testDashboard();
  
  console.log('\n=== All tests completed ===');
}

function testHealth() {
  return new Promise((resolve) => {
    const req = http.request({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/health',
      method: 'GET'
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        console.log('1. Health Check:', res.statusCode === 200 ? 'PASS' : 'FAIL');
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log('1. Health Check: FAIL -', e.message);
      resolve();
    });
    req.end();
  });
}

function testLogin() {
  return new Promise((resolve) => {
    const data = JSON.stringify({ username: 'admin', password: 'Demo@2026' });
    const req = http.request({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          global.testToken = json.token;
          console.log('2. Login Test:', res.statusCode === 200 && json.token ? 'PASS' : 'FAIL');
        } catch (e) {
          console.log('2. Login Test: FAIL -', body);
        }
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log('2. Login Test: FAIL -', e.message);
      resolve();
    });
    req.write(data);
    req.end();
  });
}

function testEmployees() {
  return new Promise((resolve) => {
    if (!global.testToken) {
      console.log('3. Employees Test: SKIP (no token)');
      resolve();
      return;
    }
    
    const req = http.request({
      hostname: '127.0.0.1',
      port: PORT,
      path: '/api/employees',
      method: 'GET',
      headers: { 'Authorization': `Bearer ${global.testToken}` }
    }, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          console.log('3. Employees Test:', res.statusCode === 200 && json.data ? 'PASS' : 'FAIL');
          console.log('   - Total employees:', json.total);
        } catch (e) {
          console.log('3. Employees Test: FAIL -', body);
        }
        resolve();
      });
    });
    req.on('error', (e) => {
      console.log('3. Employees Test: FAIL -', e.message);
      resolve();
    });
    req.end();
  });
}

function testDashboard() {
  return new Promise((resolve) => {
    if (!global.testToken) {
      console.log('4. Dashboard Test: SKIP (no token)');
      resolve();
      return;
    }

    const tests = [
      { name: 'Stats', path: '/api/dashboard/stats' },
      { name: 'Department Distribution', path: '/api/dashboard/department-distribution' },
      { name: 'Position Level Distribution', path: '/api/dashboard/position-level-distribution' },
      { name: 'Hire Resign Trend', path: '/api/dashboard/hire-resign-trend' }
    ];

    let completed = 0;
    tests.forEach(({ name, path }) => {
      const req = http.request({
        hostname: '127.0.0.1',
        port: PORT,
        path: path,
        method: 'GET',
        headers: { 'Authorization': `Bearer ${global.testToken}` }
      }, (res) => {
        let body = '';
        res.on('data', (chunk) => body += chunk);
        res.on('end', () => {
          try {
            const json = JSON.parse(body);
            const passed = res.statusCode === 200 && json.success && json.data;
            console.log(`4. Dashboard ${name}:`, passed ? 'PASS' : 'FAIL');
            if (passed && path === '/api/dashboard/stats') {
              console.log(`   - Active: ${json.data.active_count}, Resigned: ${json.data.resigned_count}`);
            }
          } catch (e) {
            console.log(`4. Dashboard ${name}: FAIL -`, body);
          }
          completed++;
          if (completed === tests.length) resolve();
        });
      });
      req.on('error', (e) => {
        console.log(`4. Dashboard ${name}: FAIL -`, e.message);
        completed++;
        if (completed === tests.length) resolve();
      });
      req.end();
    });
  });
}

startServer();