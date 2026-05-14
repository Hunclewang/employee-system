const express = require('express');
const cors = require('cors');
const { initDB, saveDB } = require('./db/init');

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
    global.saveDB = saveDB;
    console.log('[DEBUG] Set global.db and global.saveDB');
    
    console.log('[DEBUG] Loading routes...');
    const authRoutes = require('./routes/auth');
    console.log('[DEBUG] Loaded auth routes');
    const userRoutes = require('./routes/users');
    console.log('[DEBUG] Loaded user routes');
    const departmentRoutes = require('./routes/departments');
    console.log('[DEBUG] Loaded department routes');
    const dataDictRoutes = require('./routes/dataDicts');
    console.log('[DEBUG] Loaded dataDict routes');
    const employeeRoutes = require('./routes/employeeRoutes');
    console.log('[DEBUG] Loaded employee routes');
    const approvalRoutes = require('./routes/approvals');
    console.log('[DEBUG] Loaded approval routes');
    const dashboardRoutes = require('./routes/dashboard');
    console.log('[DEBUG] Loaded dashboard routes');
    console.log('[DEBUG] All routes loaded');
    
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
    });
  } catch (error) {
    console.error('Server start error:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
};

startServer().catch(err => {
  console.error('Fatal error:', err.message);
  process.exit(1);
});