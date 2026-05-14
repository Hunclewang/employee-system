const express = require('express');
const cors = require('cors');
const { initDB } = require('./src/db/init');

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

let db;

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  console.error(err.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

const startServer = async () => {
  try {
    console.log('[DEBUG] Initializing DB...');
    db = await initDB();
    console.log('[DEBUG] DB initialized');
    
    global.db = db;
    console.log('[DEBUG] Set global.db');
    
    // 测试数据库查询
    const deptCount = db.exec('SELECT COUNT(*) as count FROM departments');
    console.log('[DEBUG] Departments count:', deptCount[0].values[0][0]);
    
    // 加载路由
    console.log('[DEBUG] Loading routes...');
    const authRoutes = require('./src/routes/auth');
    const userRoutes = require('./src/routes/users');
    const departmentRoutes = require('./src/routes/departments');
    const dataDictRoutes = require('./src/routes/dataDicts');
    const employeeRoutes = require('./src/routes/employeeRoutes');
    const approvalRoutes = require('./src/routes/approvals');
    console.log('[DEBUG] Routes loaded');
    
    app.use('/api/auth', authRoutes);
    app.use('/api/users', userRoutes);
    app.use('/api/departments', departmentRoutes);
    app.use('/api/data-dicts', dataDictRoutes);
    app.use('/api/employees', employeeRoutes);
    app.use('/api/approvals', approvalRoutes);
    
    app.get('/api/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date().toISOString() });
    });
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[DEBUG] HR System Backend running on http://localhost:${PORT}`);
      setTimeout(() => {
        testConnection();
      }, 1000);
    });
    
  } catch (error) {
    console.error('[ERROR] Server start error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

function testConnection() {
  const http = require('http');
  const req = http.request({
    hostname: 'localhost',
    port: PORT,
    path: '/api/health',
    method: 'GET'
  }, (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      console.log('[DEBUG] Self-test passed:', res.statusCode);
    });
  });
  req.on('error', (e) => {
    console.error('[ERROR] Self-test failed:', e.message);
  });
  req.end();
}

startServer();