const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, './db/hr-system.db');

const employees = [
  { name: '张伟', gender: 'male', department_id: 2, position: '开发工程师', level: '高级', hire_date: '2024-03-15' },
  { name: '李娜', gender: 'female', department_id: 2, position: '开发工程师', level: '中级', hire_date: '2024-06-20' },
  { name: '王强', gender: 'male', department_id: 2, position: '测试工程师', level: '中级', hire_date: '2024-08-10' },
  { name: '刘芳', gender: 'female', department_id: 2, position: '前端工程师', level: '初级', hire_date: '2025-01-05' },
  { name: '陈明', gender: 'male', department_id: 2, position: '运维工程师', level: '高级', hire_date: '2023-11-28' },
  { name: '杨丽', gender: 'female', department_id: 3, position: '产品经理', level: '高级', hire_date: '2023-12-15' },
  { name: '赵磊', gender: 'male', department_id: 3, position: '产品专员', level: '中级', hire_date: '2024-04-22' },
  { name: '孙燕', gender: 'female', department_id: 3, position: 'UI设计师', level: '初级', hire_date: '2024-09-01' },
  { name: '周涛', gender: 'male', department_id: 3, position: '产品经理', level: '初级', hire_date: '2025-02-14' },
  { name: '吴婷', gender: 'female', department_id: 4, position: '人事专员', level: '中级', hire_date: '2024-05-18' },
  { name: '郑凯', gender: 'male', department_id: 4, position: '招聘专员', level: '初级', hire_date: '2024-10-08' },
  { name: '黄敏', gender: 'female', department_id: 4, position: '培训专员', level: '初级', hire_date: '2025-03-01' },
  { name: '马超', gender: 'male', department_id: 5, position: '市场经理', level: '高级', hire_date: '2023-10-20' },
  { name: '林静', gender: 'female', department_id: 5, position: '市场专员', level: '中级', hire_date: '2024-07-12' },
  { name: '何伟', gender: 'male', department_id: 5, position: '销售代表', level: '初级', hire_date: '2024-11-30' },
  { name: '罗琳', gender: 'female', department_id: 6, position: '财务主管', level: '高级', hire_date: '2023-09-01' },
  { name: '郭峰', gender: 'male', department_id: 6, position: '会计', level: '中级', hire_date: '2024-02-28' },
  { name: '徐丽', gender: 'female', department_id: 6, position: '出纳', level: '初级', hire_date: '2024-08-25' },
  { name: '梁军', gender: 'male', department_id: 2, position: '架构师', level: '专家', hire_date: '2023-06-15' },
  { name: '谢芳', gender: 'female', department_id: 3, position: '数据分析师', level: '中级', hire_date: '2024-03-10' },
];

const main = async () => {
  try {
    const SQL = await initSqlJs();
    
    let db;
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }

    console.log('正在清空所有表数据...');
    
    db.run('DELETE FROM approvals');
    db.run('DELETE FROM refresh_tokens');
    db.run('DELETE FROM login_attempts');
    db.run('DELETE FROM data_dicts');
    db.run('DELETE FROM users');
    db.run('DELETE FROM departments');
    
    db.run("DELETE FROM sqlite_sequence WHERE name IN ('departments', 'users', 'data_dicts', 'approvals')");

    console.log('正在创建演示公司结构...');
    
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (1, '艾科科技', NULL, 1)");
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (2, '技术部', 1, 1)");
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (3, '产品部', 1, 2)");
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (4, '人事部', 1, 3)");
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (5, '市场部', 1, 4)");
    db.run("INSERT INTO departments (id, name, parent_id, sort_order) VALUES (6, '财务部', 1, 5)");

    console.log('正在创建管理账号...');
    
    const hashedPassword = bcrypt.hashSync('admin123', 10);
    
    db.run("INSERT INTO users (id, username, password, name, role, department_id, position, level, hire_date, status) VALUES (1, 'admin', ?, '张建国', 'admin', 1, '总监', '专家', '2022-01-15', 'active')", [hashedPassword]);
    db.run("INSERT INTO users (id, username, password, name, role, department_id, position, level, hire_date, status) VALUES (2, 'leader_zhang', ?, '张伟', 'dept_leader', 2, '技术经理', '高级', '2023-03-15', 'active')", [hashedPassword]);
    db.run("INSERT INTO users (id, username, password, name, role, department_id, position, level, hire_date, status) VALUES (3, 'hr_wang', ?, '王秀英', 'hr', 4, '人事主管', '高级', '2023-05-20', 'active')", [hashedPassword]);

    console.log('正在创建员工数据...');
    
    let employeeId = 4;
    employees.forEach((emp, index) => {
      const status = index < 18 ? 'active' : 'resigned';
      const username = emp.name.toLowerCase().replace(/\s+/g, '');
      const manager_id = emp.department_id === 2 ? 2 : null;
      
      db.run(
        "INSERT INTO users (id, username, password, name, gender, role, department_id, manager_id, position, level, hire_date, status, phone, email) VALUES (?, ?, ?, ?, ?, 'employee', ?, ?, ?, ?, ?, ?, ?, ?)",
        [
          employeeId++,
          username,
          hashedPassword,
          emp.name,
          emp.gender,
          emp.department_id,
          manager_id,
          emp.position,
          emp.level,
          emp.hire_date,
          status,
          `138${String(1000000000 + employeeId * 10000).slice(-8)}`,
          `${username}@ike-tech.com`
        ]
      );
    });

    console.log('正在创建数据字典...');
    
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'dev', '开发工程师', 1)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'test', '测试工程师', 2)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'fe', '前端工程师', 3)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'ops', '运维工程师', 4)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'pm', '产品经理', 5)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'ui', 'UI设计师', 6)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'hr', '人事专员', 7)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'finance', '财务', 8)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('position', 'marketing', '市场', 9)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', '初级', '初级', 1)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', '中级', '中级', 2)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', '高级', '高级', 3)");
    db.run("INSERT INTO data_dicts (type, value, label, sort_order) VALUES ('level', '专家', '专家', 4)");

    console.log('正在创建审批记录...');
    
    db.run("INSERT INTO approvals (type, applicant_id, applicant_name, department_id, manager_id, hr_id, status, reason, manager_comment, hr_comment, created_at, updated_at) VALUES ('resign', 21, '梁军', 2, 2, 3, 'approved', '个人发展原因，已收到其他公司offer', '同意离职申请，梁军是优秀的架构师，希望未来能保持联系。', '已完成离职手续办理，工资已结清。', '2026-03-10 09:30:00', '2026-03-15 14:00:00')");
    db.run("INSERT INTO approvals (type, applicant_id, applicant_name, department_id, manager_id, hr_id, status, reason, created_at) VALUES ('resign', 22, '谢芳', 3, 1, 3, 'pending', '家庭原因，需要回老家发展', '2026-05-10 10:00:00')");

    console.log('正在保存数据库...');
    
    const data = db.export();
    const buffer = Buffer.from(data);
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(dbPath, buffer);

    console.log('\n✓ 演示数据已就绪，现在可以演示了！');
    console.log('\n登录账号：');
    console.log('  admin / admin123 (管理员)');
    console.log('  leader_zhang / admin123 (技术部领导)');
    console.log('  hr_wang / admin123 (人事)');
    console.log('\n员工账号示例：');
    console.log('  zhangwei / admin123 (技术部)');
    console.log('  lina / admin123 (技术部)');
    console.log('  yangli / admin123 (产品部)');

  } catch (error) {
    console.error('初始化失败:', error);
    process.exit(1);
  }
};

main();