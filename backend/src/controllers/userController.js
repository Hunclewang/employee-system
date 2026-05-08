const bcrypt = require('bcryptjs');
const { saveDB } = require('../db/init');

const getUsers = (req, res) => {
  try {
    const { page = 1, pageSize = 10, name, department_id, status, role } = req.query;
    const offset = (page - 1) * pageSize;

    let whereClause = 'WHERE 1=1';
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
    if (role) {
      whereClause += ' AND u.role = ?';
      params.push(role);
    }

    const countResult = global.db.prepare(`SELECT COUNT(*) as total FROM users u ${whereClause}`).get(...params);

    const users = global.db.prepare(`
      SELECT u.id, u.username, u.name, u.role, u.department_id, u.position, u.level, u.status, u.phone, u.email, u.avatar,
             u.created_at, d.name as department_name,
             pos.label as position_label, lvl.label as level_label
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      ${whereClause}
      ORDER BY u.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(pageSize), parseInt(offset));

    res.json({
      data: users,
      total: countResult.total,
      page: parseInt(page),
      pageSize: parseInt(pageSize)
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getUserById = (req, res) => {
  try {
    const { id } = req.params;

    const user = global.db.prepare(`
      SELECT u.id, u.username, u.name, u.role, u.department_id, u.position, u.level, u.status, u.phone, u.email, u.avatar,
             u.created_at, u.updated_at, d.name as department_name,
             pos.label as position_label, lvl.label as level_label
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      WHERE u.id = ?
    `).get(id);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get user by id error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const createUser = (req, res) => {
  try {
    const { username, password, name, role, department_id, position, level, phone, email } = req.body;

    if (!username || !password || !name || !role) {
      return res.status(400).json({ error: '用户名、密码、姓名、角色不能为空' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: '密码长度至少6位' });
    }

    const existingUser = global.db.prepare('SELECT id FROM users WHERE username = ?').get(username);
    if (existingUser) {
      return res.status(400).json({ error: '用户名已存在' });
    }

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: '手机号格式不正确' });
    }

    const hashedPassword = bcrypt.hashSync(password, 10);

    global.db.prepare(`
      INSERT INTO users (username, password, name, role, department_id, position, level, phone, email)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(username, hashedPassword, name, role, department_id || null, position || null, level || null, phone || null, email || null);
    saveDB();

    const newUser = global.db.prepare('SELECT id, username, name, role, department_id, position, level, status FROM users WHERE username = ?')
      .get(username);

    res.status(201).json({
      message: '用户创建成功',
      user: newUser
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const updateUser = (req, res) => {
  try {
    const { id } = req.params;
    const { name, role, department_id, position, level, phone, email, status } = req.body;

    const user = global.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: '手机号格式不正确' });
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (role !== undefined) {
      updates.push('role = ?');
      values.push(role);
    }
    if (department_id !== undefined) {
      updates.push('department_id = ?');
      values.push(department_id);
    }
    if (position !== undefined) {
      updates.push('position = ?');
      values.push(position);
    }
    if (level !== undefined) {
      updates.push('level = ?');
      values.push(level);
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

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    global.db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    saveDB();

    const updatedUser = global.db.prepare('SELECT id, username, name, role, department_id, position, level, status FROM users WHERE id = ?')
      .get(id);

    res.json({
      message: '用户更新成功',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const deleteUser = (req, res) => {
  try {
    const { id } = req.params;

    const user = global.db.prepare('SELECT * FROM users WHERE id = ?').get(id);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ error: '不能删除管理员账户' });
    }

    global.db.prepare('UPDATE users SET status = ? WHERE id = ?').run('inactive', id);
    saveDB();

    res.json({ message: '用户已停用' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser
};
