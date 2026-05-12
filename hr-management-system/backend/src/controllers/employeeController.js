const bcrypt = require('bcryptjs');
const { saveDB } = require('../db/init');

const generateEmployeeId = () => {
  const now = new Date();
  const year = now.getFullYear().toString().slice(-2);
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const random = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
  return `EMP${year}${month}${random}`;
};

const getEmployees = (req, res) => {
  try {
    const { page = 1, pageSize = 10, name, department_id, status } = req.query;
    const offset = (page - 1) * pageSize;
    const currentUser = req.user;

    let whereClause = 'WHERE u.status != "locked"';
    const params = [];

    if (currentUser.role === 'employee') {
      whereClause += ' AND u.id = ?';
      params.push(currentUser.id);
    } else {
      if (name) {
        whereClause += ' AND u.name LIKE ?';
        params.push(`%${name}%`);
      }
      if (department_id) {
        whereClause += ' AND u.department_id = ?';
        params.push(department_id);
      }
      if (status) {
        whereClause += ' AND u.status = ?';
        params.push(status);
      }
    }

    const countResult = global.db.prepare(`SELECT COUNT(*) as total FROM users u ${whereClause}`).get(...params);

    const employees = global.db.prepare(`
      SELECT u.id, u.username, u.name, u.employee_id, u.gender, u.role, u.department_id,
             u.manager_id, u.position, u.level, u.hire_date, u.status, u.phone, u.email,
             d.name as department_name, m.name as manager_name,
             pos.label as position_label, lvl.label as level_label
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users m ON u.manager_id = m.id
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(pageSize), parseInt(offset));

    res.json({
      data: employees.map(e => ({
        ...e,
        gender_label: e.gender === 'male' ? '男' : e.gender === 'female' ? '女' : '-',
        status_label: e.status === 'active' ? '在职' : e.status === 'inactive' ? '停用' : e.status === 'pending_resign' ? '待离职' : e.status === 'resigned' ? '离职' : e.status
      })),
      total: countResult.total,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
  } catch (error) {
    console.error('Get employees error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getEmployeeById = (req, res) => {
  try {
    const { id } = req.params;

    const employee = global.db.prepare(`
      SELECT u.id, u.username, u.name, u.employee_id, u.gender, u.role, u.department_id,
             u.manager_id, u.position, u.level, u.hire_date, u.status, u.phone, u.email,
             d.name as department_name, m.name as manager_name,
             pos.label as position_label, lvl.label as level_label,
             u.created_at, u.updated_at
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users m ON u.manager_id = m.id
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      WHERE u.id = ?
    `).get(id);

    if (!employee) {
      return res.status(404).json({ error: '员工不存在' });
    }

    const approvals = global.db.prepare(`
      SELECT a.id, a.type, a.status, a.reason, a.created_at, a.updated_at
      FROM approvals a
      WHERE a.applicant_id = ?
      ORDER BY a.created_at DESC
    `).all(id);

    res.json({
      employee: {
        ...employee,
        gender_label: employee.gender === 'male' ? '男' : employee.gender === 'female' ? '女' : '-',
        status_label: employee.status === 'active' ? '在职' : employee.status === 'inactive' ? '停用' : employee.status === 'pending_resign' ? '待离职' : employee.status === 'resigned' ? '离职' : employee.status
      },
      approvals
    });
  } catch (error) {
    console.error('Get employee by id error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const createEmployee = (req, res) => {
  try {
    const { name, employee_id, gender, department_id, manager_id, position, level, hire_date, phone, email } = req.body;

    if (!name || !department_id) {
      return res.status(400).json({ error: '姓名和部门不能为空' });
    }

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: '手机号格式不正确' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    const empId = employee_id || generateEmployeeId();
    const existingEmployee = global.db.prepare('SELECT id FROM users WHERE employee_id = ?').get(empId);
    if (existingEmployee) {
      return res.status(400).json({ error: '工号已存在' });
    }

    const existingUsername = global.db.prepare('SELECT id FROM users WHERE username = ?').get(empId);
    if (existingUsername) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    const hashedPassword = bcrypt.hashSync('123456', 10);

    global.db.prepare(`
      INSERT INTO users (username, password, name, employee_id, gender, role, department_id,
                         manager_id, position, level, hire_date, phone, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(empId, hashedPassword, name, empId, gender, 'employee', department_id || null, 
           manager_id || null, position || null, level || null, hire_date || null, phone || null, email || null);
    saveDB();

    res.status(201).json({
      message: '员工创建成功',
      employee_id: empId
    });
  } catch (error) {
    console.error('Create employee error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const updateEmployee = (req, res) => {
  try {
    const { id } = req.params;
    const { name, employee_id, gender, department_id, manager_id, position, level, hire_date, phone, email, status, role } = req.body;

    const employee = global.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!employee) {
      return res.status(404).json({ error: '员工不存在' });
    }

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: '手机号格式不正确' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    if (employee_id && employee_id !== employee.employee_id) {
      const existing = global.db.prepare('SELECT id FROM users WHERE employee_id = ?').get(employee_id);
      if (existing) {
        return res.status(400).json({ error: '工号已存在' });
      }
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (employee_id !== undefined) {
      updates.push('employee_id = ?');
      values.push(employee_id);
    }
    if (gender !== undefined) {
      updates.push('gender = ?');
      values.push(gender);
    }
    if (department_id !== undefined) {
      updates.push('department_id = ?');
      values.push(department_id);
    }
    if (manager_id !== undefined) {
      updates.push('manager_id = ?');
      values.push(manager_id);
    }
    if (position !== undefined) {
      updates.push('position = ?');
      values.push(position);
    }
    if (level !== undefined) {
      updates.push('level = ?');
      values.push(level);
    }
    if (hire_date !== undefined) {
      updates.push('hire_date = ?');
      values.push(hire_date);
    }
    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (email !== undefined) {
      updates.push('email = ?');
      values.push(email);
    }
    if (status !== undefined) {
      updates.push('status = ?');
      values.push(status);
    }
    if (role !== undefined) {
      updates.push('role = ?');
      values.push(role);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    global.db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    saveDB();

    res.json({ message: '员工信息更新成功' });
  } catch (error) {
    console.error('Update employee error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const deleteEmployee = (req, res) => {
  try {
    const { id } = req.params;

    const employee = global.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!employee) {
      return res.status(404).json({ error: '员工不存在' });
    }

    if (employee.status === 'resigned') {
      return res.status(400).json({ error: '该员工已离职' });
    }

    const currentUser = req.user;
    if (currentUser.role === 'admin' || currentUser.role === 'hr') {
      global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
      saveDB();
      return res.json({ message: '员工已离职' });
    }

    res.status(403).json({ error: '权限不足' });
  } catch (error) {
    console.error('Delete employee error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const submitResign = (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    const employee = global.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!employee) {
      return res.status(404).json({ error: '员工不存在' });
    }

    if (employee.status === 'resigned') {
      return res.status(400).json({ error: '该员工已离职' });
    }

    if (employee.status === 'pending_resign') {
      return res.status(400).json({ error: '该员工已有待处理的离职申请' });
    }

    const currentUser = req.user;
    if (currentUser.role === 'admin' || currentUser.role === 'hr') {
      global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
      saveDB();
      return res.json({ message: '员工已离职' });
    }

    const managerId = employee.manager_id;
    const hrUsers = global.db.prepare('SELECT id FROM users WHERE role = "hr" AND status = "active"').all();
    const hrId = hrUsers.length > 0 ? hrUsers[0].id : null;

    global.db.prepare(`
      INSERT INTO approvals (type, applicant_id, applicant_name, department_id, manager_id, hr_id, reason)
      VALUES ('resign', ?, ?, ?, ?, ?, ?)
    `).run(id, employee.name, employee.department_id, managerId || null, hrId || null, reason || '');
    
    global.db.prepare('UPDATE users SET status = "pending_resign", updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    saveDB();

    res.json({ message: '离职申请已提交，请等待审批' });
  } catch (error) {
    console.error('Submit resign error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const importEmployees = (req, res) => {
  try {
    const { data } = req.body;
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: '导入数据格式不正确' });
    }

    const results = { success: 0, failed: 0, errors: [] };

    data.forEach((row, index) => {
      try {
        const lineNum = row.rowIndex || (index + 2);
        
        const name = row.name || row['姓名'];
        const departmentName = row.department_name || row['部门'];
        
        if (!name || !departmentName) {
          results.failed++;
          results.errors.push(`第${lineNum}行：姓名或部门不能为空`);
          return;
        }

        const department = global.db.prepare('SELECT id FROM departments WHERE name = ?').get(departmentName);
        if (!department) {
          results.failed++;
          results.errors.push(`第${lineNum}行：部门 "${departmentName}" 不存在`);
          return;
        }

        const empId = row.employee_id || row['工号'] || generateEmployeeId();
        const existing = global.db.prepare('SELECT id FROM users WHERE employee_id = ?').get(empId);
        if (existing) {
          results.failed++;
          results.errors.push(`第${lineNum}行：工号 "${empId}" 已存在，跳过`);
          return;
        }

        const hashedPassword = bcrypt.hashSync('123456', 10);

        const gender = row.gender || row['性别'];
        const managerId = row.manager_id || row['直属上级ID'];
        const position = row.position || row['岗位'];
        const level = row.level || row['级别'];
        const hireDate = row.hire_date || row['入职时间'];
        const phone = row.phone || row['手机'];
        const email = row.email || row['邮箱'];

        global.db.prepare(`
          INSERT INTO users (username, password, name, employee_id, gender, role, department_id,
                             manager_id, position, level, hire_date, phone, email)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(empId, hashedPassword, name, empId, gender || null, 'employee', department.id, 
               managerId || null, position || null, level || null, 
               hireDate || null, phone || null, email || null);
        
        results.success++;
      } catch (e) {
        results.failed++;
        results.errors.push(`第${index + 2}行：导入失败 - ${e.message}`);
      }
    });

    saveDB();

    res.json(results);
  } catch (error) {
    console.error('Import employees error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const exportEmployees = (req, res) => {
  try {
    const { name, department_id, status } = req.query;

    let whereClause = 'WHERE u.status != "locked"';
    const params = [];

    if (name) {
      whereClause += ' AND u.name LIKE ?';
      params.push(`%${name}%`);
    }
    if (department_id) {
      whereClause += ' AND u.department_id = ?';
      params.push(department_id);
    }
    if (status) {
      whereClause += ' AND u.status = ?';
      params.push(status);
    }

    const employees = global.db.prepare(`
      SELECT u.name, u.employee_id, 
             CASE u.gender WHEN 'male' THEN '男' WHEN 'female' THEN '女' ELSE '-' END as gender,
             d.name as department_name,
             pos.label as position_label,
             lvl.label as level_label,
             m.name as manager_name,
             u.phone,
             u.hire_date,
             CASE u.status WHEN 'active' THEN '在职' WHEN 'inactive' THEN '停用' WHEN 'resigned' THEN '离职' ELSE u.status END as status_label,
             u.email
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN users m ON u.manager_id = m.id
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      ${whereClause}
      ORDER BY u.created_at DESC
    `).all(...params);

    res.json({ data: employees });
  } catch (error) {
    console.error('Export employees error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getManagers = (req, res) => {
  try {
    const managers = global.db.prepare(`
      SELECT u.id, u.name, d.name as department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.role IN ('dept_leader', 'admin') AND u.status = 'active'
      ORDER BY d.name, u.name
    `).all();

    res.json({ data: managers });
  } catch (error) {
    console.error('Get managers error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getPendingApprovals = (req, res) => {
  try {
    const currentUser = req.user;
    const { type = 'resign' } = req.query;

    let whereClause = '';
    const params = [];

    if (currentUser.role === 'hr') {
      whereClause = 'WHERE (a.status = "pending" OR a.status = "manager_approved") AND a.hr_id = ?';
      params.push(currentUser.id);
    } else if (currentUser.role === 'dept_leader') {
      whereClause = 'WHERE a.status = "pending" AND a.manager_id = ?';
      params.push(currentUser.id);
    } else if (currentUser.role === 'admin') {
      whereClause = 'WHERE a.status = "pending" OR a.status = "manager_approved"';
    } else {
      return res.status(403).json({ error: '权限不足' });
    }

    if (type) {
      whereClause += ' AND a.type = ?';
      params.push(type);
    }

    const approvals = global.db.prepare(`
      SELECT a.id, a.type, a.applicant_id, a.applicant_name, a.department_id, 
             a.manager_id, a.hr_id, a.status, a.reason, a.created_at,
             u.name as manager_name, h.name as hr_name, d.name as department_name,
             app.phone as applicant_phone, app.email as applicant_email
      FROM approvals a
      LEFT JOIN users u ON a.manager_id = u.id
      LEFT JOIN users h ON a.hr_id = h.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users app ON a.applicant_id = app.id
      ${whereClause}
      ORDER BY a.created_at DESC
    `).all(...params);

    res.json({ data: approvals });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const approveResign = (req, res) => {
  try {
    const { id } = req.params;
    const { action, comment } = req.body;

    if (!action || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({ error: '无效的操作类型' });
    }

    const approval = global.db.prepare('SELECT * FROM approvals WHERE id = ?').get(id);
    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    if (approval.status === 'approved' || approval.status === 'rejected') {
      return res.status(400).json({ error: '该申请已处理' });
    }

    const currentUser = req.user;
    const isManager = currentUser.id === approval.manager_id;
    const isHr = currentUser.id === approval.hr_id;
    const isAdmin = currentUser.role === 'admin';

    if (!isManager && !isHr && !isAdmin) {
      return res.status(403).json({ error: '您不是该申请的审批人' });
    }

    if (action === 'approve') {
      if (isAdmin) {
        global.db.prepare('UPDATE approvals SET status = "approved", manager_comment = ?, hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(comment || '', comment || '', id);
        global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(approval.applicant_id);
        res.json({ message: '审批已通过，员工已离职' });
      } else if (isHr) {
        if (approval.status === 'pending') {
          global.db.prepare('UPDATE approvals SET status = "manager_approved", hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(comment || '', id);
          res.json({ message: '人事已预审批，等待直属上级审批' });
        } else {
          global.db.prepare('UPDATE approvals SET status = "approved", hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(comment || '', id);
          global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(approval.applicant_id);
          res.json({ message: '二级审批已通过，员工已离职' });
        }
      } else if (isManager) {
        if (approval.status === 'pending') {
          global.db.prepare('UPDATE approvals SET status = "manager_approved", manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(comment || '', id);
          res.json({ message: '一级审批已通过，等待人事审批' });
        } else {
          global.db.prepare('UPDATE approvals SET status = "approved", manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(comment || '', id);
          global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?')
            .run(approval.applicant_id);
          res.json({ message: '二级审批已通过，员工已离职' });
        }
      }
    } else {
      if (isAdmin) {
        global.db.prepare('UPDATE approvals SET status = "rejected", manager_comment = ?, hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(comment || '', comment || '', id);
      } else if (isHr) {
        global.db.prepare('UPDATE approvals SET status = "rejected", hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(comment || '', id);
      } else if (isManager) {
        global.db.prepare('UPDATE approvals SET status = "rejected", manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
          .run(comment || '', id);
      }
      global.db.prepare('UPDATE users SET status = "active", updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .run(approval.applicant_id);
    }

    saveDB();
    res.json({ message: action === 'approve' ? (isManager ? '一级审批已通过，等待人事审批' : '审批已通过') : '审批已拒绝' });
  } catch (error) {
    console.error('Approve resign error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getApprovalById = (req, res) => {
  try {
    const { id } = req.params;

    const approval = global.db.prepare(`
      SELECT a.id, a.type, a.applicant_id, a.applicant_name, a.department_id, 
             a.manager_id, a.hr_id, a.status, a.reason, a.manager_comment, 
             a.hr_comment, a.created_at, a.updated_at,
             u.name as manager_name, h.name as hr_name, d.name as department_name,
             app.phone as applicant_phone, app.email as applicant_email,
             app.position as applicant_position, app.level as applicant_level
      FROM approvals a
      LEFT JOIN users u ON a.manager_id = u.id
      LEFT JOIN users h ON a.hr_id = h.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users app ON a.applicant_id = app.id
      WHERE a.id = ?
    `).get(id);

    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    res.json({ data: {
      ...approval,
      status_label: approval.status === 'pending' ? '待审批' : approval.status === 'manager_approved' ? '一级已通过' : approval.status === 'approved' ? '已通过' : approval.status === 'rejected' ? '已拒绝' : approval.status
    } });
  } catch (error) {
    console.error('Get approval by id error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getMyApprovals = (req, res) => {
  try {
    const currentUser = req.user;
    const { type = 'resign', status } = req.query;

    let whereClause = 'WHERE a.applicant_id = ?';
    const params = [currentUser.id];

    if (type) {
      whereClause += ' AND a.type = ?';
      params.push(type);
    }

    if (status) {
      whereClause += ' AND a.status = ?';
      params.push(status);
    }

    const approvals = global.db.prepare(`
      SELECT a.id, a.type, a.applicant_id, a.applicant_name, a.department_id, 
             a.status, a.reason, a.manager_comment, a.hr_comment, 
             a.created_at, a.updated_at, d.name as department_name
      FROM approvals a
      LEFT JOIN departments d ON a.department_id = d.id
      ${whereClause}
      ORDER BY a.created_at DESC
    `).all(...params);

    res.json({ 
      data: approvals.map(a => ({
        ...a,
        status_label: a.status === 'pending' ? '待审批' : a.status === 'manager_approved' ? '一级已通过' : a.status === 'approved' ? '已通过' : a.status === 'rejected' ? '已拒绝' : a.status
      })) 
    });
  } catch (error) {
    console.error('Get my approvals error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getApprovalHistory = (req, res) => {
  try {
    const currentUser = req.user;

    if (currentUser.role !== 'admin' && currentUser.role !== 'hr') {
      return res.status(403).json({ error: '权限不足' });
    }

    const { applicant_name, status, start_date, end_date } = req.query;

    let whereClause = '';
    const params = [];

    if (applicant_name) {
      whereClause = 'WHERE a.applicant_name LIKE ?';
      params.push(`%${applicant_name}%`);
    }

    if (status) {
      whereClause += whereClause ? ' AND ' : 'WHERE ';
      whereClause += 'a.status = ?';
      params.push(status);
    }

    if (start_date) {
      whereClause += whereClause ? ' AND ' : 'WHERE ';
      whereClause += 'a.created_at >= ?';
      params.push(start_date);
    }

    if (end_date) {
      whereClause += whereClause ? ' AND ' : 'WHERE ';
      whereClause += 'a.created_at <= ?';
      params.push(end_date);
    }

    const approvals = global.db.prepare(`
      SELECT a.id, a.type, a.applicant_id, a.applicant_name, a.department_id, 
             a.status, a.reason, a.manager_comment, a.hr_comment, 
             a.created_at, a.updated_at, d.name as department_name
      FROM approvals a
      LEFT JOIN departments d ON a.department_id = d.id
      ${whereClause}
      ORDER BY a.created_at DESC
    `).all(...params);

    res.json({ 
      data: approvals.map(a => ({
        ...a,
        status_label: a.status === 'pending' ? '待审批' : a.status === 'manager_approved' ? '一级已通过' : a.status === 'approved' ? '已通过' : a.status === 'rejected' ? '已拒绝' : a.status
      })),
      total: approvals.length
    });
  } catch (error) {
    console.error('Get approval history error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  submitResign,
  importEmployees,
  exportEmployees,
  getManagers,
  getPendingApprovals,
  approveResign,
  getApprovalById,
  getMyApprovals,
  getApprovalHistory
};
