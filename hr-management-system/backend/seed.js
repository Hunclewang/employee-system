const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, './db/hr-system.db');

let db;

const clearAllData = () => {
  db.run("DELETE FROM approvals");
  db.run("DELETE FROM refresh_tokens");
  db.run("DELETE FROM login_attempts");
  db.run("DELETE FROM data_dicts");
  db.run("DELETE FROM users");
  db.run("DELETE FROM departments");
  db.run("DELETE FROM sqlite_sequence WHERE name IN ('departments', 'users', 'data_dicts', 'login_attempts', 'refresh_tokens', 'approvals')");
};

const insertDepartments = () => {
  const departments = [
    { name: '技术部', parent_id: null, sort_order: 1 },
    { name: '产品部', parent_id: null, sort_order: 2 },
    { name: '人事部', parent_id: null, sort_order: 3 },
    { name: '市场部', parent_id: null, sort_order: 4 },
    { name: '财务部', parent_id: null, sort_order: 5 }
  ];

  departments.forEach(dept => {
    db.run(
      "INSERT INTO departments (name, parent_id, sort_order) VALUES (?, ?, ?)",
      [dept.name, dept.parent_id, dept.sort_order]
    );
  });
};

const insertDataDicts = () => {
  const positions = [
    { type: 'position', value: 'dev', label: '开发工程师', sort_order: 1 },
    { type: 'position', value: 'test', label: '测试工程师', sort_order: 2 },
    { type: 'position', value: 'pm', label: '项目经理', sort_order: 3 },
    { type: 'position', value: 'product', label: '产品经理', sort_order: 4 },
    { type: 'position', value: 'designer', label: '设计师', sort_order: 5 },
    { type: 'position', value: 'hr', label: '人事专员', sort_order: 6 },
    { type: 'position', value: 'recruiter', label: '招聘专员', sort_order: 7 },
    { type: 'position', value: 'marketing', label: '市场专员', sort_order: 8 },
    { type: 'position', value: 'sales', label: '销售代表', sort_order: 9 },
    { type: 'position', value: 'finance', label: '财务专员', sort_order: 10 },
    { type: 'position', value: 'accountant', label: '会计', sort_order: 11 },
    { type: 'position', value: 'director', label: '总监', sort_order: 12 },
    { type: 'position', value: 'manager', label: '经理', sort_order: 13 }
  ];

  const levels = [
    { type: 'level', value: 'l1', label: '初级', sort_order: 1 },
    { type: 'level', value: 'l2', label: '中级', sort_order: 2 },
    { type: 'level', value: 'l3', label: '高级', sort_order: 3 },
    { type: 'level', value: 'l4', label: '专家', sort_order: 4 },
    { type: 'level', value: 'l5', label: '架构师', sort_order: 5 }
  ];

  positions.forEach(pos => {
    db.run(
      "INSERT INTO data_dicts (type, value, label, sort_order) VALUES (?, ?, ?, ?)",
      [pos.type, pos.value, pos.label, pos.sort_order]
    );
  });

  levels.forEach(lvl => {
    db.run(
      "INSERT INTO data_dicts (type, value, label, sort_order) VALUES (?, ?, ?, ?)",
      [lvl.type, lvl.value, lvl.label, lvl.sort_order]
    );
  });
};

const insertUsers = () => {
  const hashedPassword = bcrypt.hashSync('Demo@2026', 10);
  
  const users = [
    { username: 'admin', name: '张伟', role: 'admin', department_id: 3, position: 'director', level: 'l5', gender: 'male', phone: '13800138001', email: 'zhang.wei@example.com', hire_date: '2020-01-15', status: 'active' },
    { username: 'hr_zhang', name: '张丽', role: 'hr', department_id: 3, position: 'manager', level: 'l4', gender: 'female', phone: '13800138002', email: 'zhang.li@example.com', hire_date: '2021-03-20', status: 'active' },
    { username: 'dept_li', name: '李明', role: 'dept_leader', department_id: 1, position: 'manager', level: 'l4', gender: 'male', phone: '13800138003', email: 'li.ming@example.com', hire_date: '2019-06-10', status: 'active' },
    { username: 'wanghua', name: '王华', role: 'employee', department_id: 1, manager_id: 3, position: 'dev', level: 'l2', gender: 'male', phone: '13800138004', email: 'wang.hua@example.com', hire_date: '2022-05-15', status: 'active' },
    { username: 'zhaoqiang', name: '赵强', role: 'employee', department_id: 1, manager_id: 3, position: 'dev', level: 'l3', gender: 'male', phone: '13800138005', email: 'zhao.qiang@example.com', hire_date: '2021-08-22', status: 'active' },
    { username: 'sunli', name: '孙丽', role: 'employee', department_id: 1, manager_id: 3, position: 'test', level: 'l2', gender: 'female', phone: '13800138006', email: 'sun.li@example.com', hire_date: '2022-01-10', status: 'active' },
    { username: 'zhoujun', name: '周军', role: 'employee', department_id: 1, manager_id: 3, position: 'dev', level: 'l1', gender: 'male', phone: '13800138007', email: 'zhou.jun@example.com', hire_date: '2023-03-01', status: 'active' },
    { username: 'wuwei', name: '吴伟', role: 'employee', department_id: 1, manager_id: 3, position: 'dev', level: 'l4', gender: 'male', phone: '13800138008', email: 'wu.wei@example.com', hire_date: '2018-11-15', status: 'resigned' },
    { username: 'chenfeng', name: '陈峰', role: 'dept_leader', department_id: 2, position: 'manager', level: 'l4', gender: 'male', phone: '13800138009', email: 'chen.feng@example.com', hire_date: '2020-04-08', status: 'active' },
    { username: 'liujuan', name: '刘娟', role: 'employee', department_id: 2, manager_id: 9, position: 'product', level: 'l3', gender: 'female', phone: '13800138010', email: 'liu.juan@example.com', hire_date: '2021-09-01', status: 'active' },
    { username: 'gaoyang', name: '高阳', role: 'employee', department_id: 2, manager_id: 9, position: 'designer', level: 'l2', gender: 'male', phone: '13800138011', email: 'gao.yang@example.com', hire_date: '2022-06-15', status: 'active' },
    { username: 'huangmei', name: '黄梅', role: 'employee', department_id: 2, manager_id: 9, position: 'pm', level: 'l3', gender: 'female', phone: '13800138012', email: 'huang.mei@example.com', hire_date: '2021-02-28', status: 'active' },
    { username: 'luzhong', name: '陆忠', role: 'employee', department_id: 2, manager_id: 9, position: 'product', level: 'l2', gender: 'male', phone: '13800138013', email: 'lu.zhong@example.com', hire_date: '2022-11-01', status: 'pending_resign' },
    { username: 'qianhong', name: '钱红', role: 'employee', department_id: 3, manager_id: 2, position: 'hr', level: 'l2', gender: 'female', phone: '13800138014', email: 'qian.hong@example.com', hire_date: '2022-07-20', status: 'active' },
    { username: 'songlin', name: '松林', role: 'employee', department_id: 3, manager_id: 2, position: 'recruiter', level: 'l1', gender: 'male', phone: '13800138015', email: 'song.lin@example.com', hire_date: '2023-02-10', status: 'active' },
    { username: 'yanfang', name: '颜芳', role: 'dept_leader', department_id: 4, position: 'manager', level: 'l4', gender: 'female', phone: '13800138016', email: 'yan.fang@example.com', hire_date: '2020-08-15', status: 'active' },
    { username: 'xuwei', name: '徐伟', role: 'employee', department_id: 4, manager_id: 16, position: 'marketing', level: 'l2', gender: 'male', phone: '13800138017', email: 'xu.wei@example.com', hire_date: '2021-10-01', status: 'active' },
    { username: 'bingbing', name: '沈冰', role: 'employee', department_id: 4, manager_id: 16, position: 'sales', level: 'l3', gender: 'female', phone: '13800138018', email: 'bing.bing@example.com', hire_date: '2020-12-20', status: 'active' },
    { username: 'dengcai', name: '邓财', role: 'dept_leader', department_id: 5, position: 'manager', level: 'l4', gender: 'male', phone: '13800138019', email: 'deng.cai@example.com', hire_date: '2019-09-01', status: 'active' },
    { username: 'fengyun', name: '冯云', role: 'employee', department_id: 5, manager_id: 19, position: 'accountant', level: 'l3', gender: 'female', phone: '13800138020', email: 'feng.yun@example.com', hire_date: '2021-05-15', status: 'active' },
    { username: 'chengming', name: '程明', role: 'employee', department_id: 5, manager_id: 19, position: 'finance', level: 'l2', gender: 'male', phone: '13800138021', email: 'cheng.ming@example.com', hire_date: '2022-04-01', status: 'resigned' }
  ];

  users.forEach(user => {
    db.run(
      "INSERT INTO users (username, password, name, role, department_id, manager_id, position, level, gender, phone, email, hire_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [user.username, hashedPassword, user.name, user.role, user.department_id || null, user.manager_id || null, user.position, user.level, user.gender, user.phone, user.email, user.hire_date, user.status]
    );
  });
};

const insertApprovals = () => {
  db.run(
    "INSERT INTO approvals (type, applicant_id, applicant_name, department_id, manager_id, hr_id, status, reason, manager_comment, hr_comment) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    ['resign', 8, '吴伟', 1, 3, 2, 'approved', '个人发展原因，计划出国留学', '同意离职申请', '已完成离职手续办理']
  );

  db.run(
    "INSERT INTO approvals (type, applicant_id, applicant_name, department_id, manager_id, hr_id, status, reason) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    ['resign', 13, '陆忠', 2, 9, 2, 'pending', '家庭原因，需要回老家发展']
  );
};

const saveDB = () => {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbPath, buffer);
  }
};

const runSeed = async () => {
  const SQL = await initSqlJs();
  
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
  
  db = new SQL.Database();

  db.run(`
    CREATE TABLE IF NOT EXISTS departments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      parent_id INTEGER,
      leader_id INTEGER,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (parent_id) REFERENCES departments(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      employee_id TEXT UNIQUE,
      gender TEXT CHECK(gender IN ('male', 'female')),
      role TEXT NOT NULL CHECK(role IN ('admin', 'dept_leader', 'hr', 'employee')),
      department_id INTEGER,
      manager_id INTEGER,
      position TEXT,
      level TEXT,
      hire_date DATETIME,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'locked', 'pending_resign', 'resigned')),
      phone TEXT,
      email TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (department_id) REFERENCES departments(id),
      FOREIGN KEY (manager_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS data_dicts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      value TEXT NOT NULL,
      label TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS login_attempts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL,
      attempts INTEGER DEFAULT 0,
      locked_until DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT UNIQUE NOT NULL,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS approvals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('resign')),
      applicant_id INTEGER NOT NULL,
      applicant_name TEXT NOT NULL,
      department_id INTEGER,
      manager_id INTEGER,
      hr_id INTEGER,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
      reason TEXT,
      manager_comment TEXT,
      hr_comment TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (applicant_id) REFERENCES users(id),
      FOREIGN KEY (department_id) REFERENCES departments(id),
      FOREIGN KEY (manager_id) REFERENCES users(id),
      FOREIGN KEY (hr_id) REFERENCES users(id)
    )
  `);

  insertDepartments();
  insertDataDicts();
  insertUsers();
  insertApprovals();
  
  saveDB();
  console.log('数据库初始化完成！');
  console.log('部门数量：5个');
  console.log('员工数量：21名（含3个管理员）');
  console.log('审批记录：2条（1条已完成，1条待审批）');
  console.log('管理员账号：admin, hr_zhang, dept_li');
  console.log('密码：Demo@2026');
};

runSeed().catch(err => {
  console.error('数据库初始化失败:', err);
});