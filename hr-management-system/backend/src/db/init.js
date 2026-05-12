const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, '../../db/hr-system.db');

let db;

const initDB = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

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

  const result = db.exec("SELECT COUNT(*) as count FROM departments");
  if (result.length === 0 || result[0].values[0][0] === 0) {
    db.run("INSERT INTO departments (name, parent_id, sort_order) VALUES ('总公司', NULL, 1)");
    db.run("INSERT INTO departments (name, parent_id, sort_order) VALUES ('技术部', 1, 1)");
    db.run("INSERT INTO departments (name, parent_id, sort_order) VALUES ('人事部', 1, 2)");
    db.run("INSERT INTO departments (name, parent_id, sort_order) VALUES ('财务部', 1, 3)");

    const hashedPassword = bcrypt.hashSync('admin123', 10);
    db.run("INSERT INTO users (username, password, name, role, department_id) VALUES ('admin', ?, '系统管理员', 'admin', 1)", [hashedPassword]);
    db.run("INSERT INTO users (username, password, name, role, department_id) VALUES ('hr001', ?, '人事经理', 'hr', 2)", [hashedPassword]);

    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'dev', '开发', 1)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'test', '测试', 2)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'pm', '项目经理', 3)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'hr', '人事专员', 4)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', 'l1', '初级', 1)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', 'l2', '中级', 2)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', 'l3', '高级', 3)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', 'l4', '专家', 4)");

    saveDB();
  }

  const wrappedDB = {
    prepare: (sql) => {
      const stmt = db.prepare(sql);
      return {
        run: (...params) => {
          stmt.bind(params);
          stmt.step();
          stmt.free();
          const lastId = db.exec("SELECT last_insert_rowid()");
          return { lastInsertRowid: lastId[0]?.values[0][0] };
        },
        get: (...params) => {
          stmt.bind(params);
          if (stmt.step()) {
            const row = stmt.getAsObject();
            stmt.free();
            return row;
          }
          stmt.free();
          return undefined;
        },
        all: (...params) => {
          stmt.bind(params);
          const results = [];
          while (stmt.step()) {
            results.push(stmt.getAsObject());
          }
          stmt.free();
          return results;
        }
      };
    },
    exec: (sql) => db.exec(sql)
  };

  return wrappedDB;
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

module.exports = { initDB, saveDB };
