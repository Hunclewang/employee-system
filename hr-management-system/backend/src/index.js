const express = require('express');
const cors = require('cors');
const { initDB, getDB, saveDB } = require('./db/init');

const app = express();
const PORT = process.env.PORT || 3002;

app.use(cors());
app.use(express.json());

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const departmentRoutes = require('./routes/departments');
const dataDictRoutes = require('./routes/dataDicts');
const employeeRoutes = require('./routes/employeeRoutes');
const dashboardRoutes = require('./routes/dashboard');

let db;

const startServer = async () => {
  db = await initDB();

  global.db = db;
  global.saveDB = saveDB;

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/departments', departmentRoutes);
  app.use('/api/data-dicts', dataDictRoutes);
  app.use('/api/employees', employeeRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ error: '服务器内部错误' });
  });

  app.listen(PORT, () => {
    console.log(`HR System Backend running on http://localhost:${PORT}`);
  });
};

startServer().catch(console.error);
