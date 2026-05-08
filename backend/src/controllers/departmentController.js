const { saveDB } = require('../db/init');

const getDepartments = (req, res) => {
  try {
    const departments = global.db.prepare(`
      SELECT d.*,
             u.name as leader_name,
             p.name as parent_name
      FROM departments d
      LEFT JOIN users u ON d.leader_id = u.id
      LEFT JOIN departments p ON d.parent_id = p.id
      ORDER BY d.sort_order, d.id
    `).all();

    res.json({ data: departments });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getDepartmentTree = (req, res) => {
  try {
    const departments = global.db.prepare('SELECT * FROM departments ORDER BY sort_order, id').all();

    const buildTree = (parentId = null) => {
      return departments
        .filter(dept => dept.parent_id === parentId)
        .map(dept => ({
          ...dept,
          children: buildTree(dept.id)
        }));
    };

    const tree = buildTree(null);
    res.json({ data: tree });
  } catch (error) {
    console.error('Get department tree error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getDepartmentById = (req, res) => {
  try {
    const { id } = req.params;

    const department = global.db.prepare(`
      SELECT d.*,
             u.name as leader_name,
             p.name as parent_name
      FROM departments d
      LEFT JOIN users u ON d.leader_id = u.id
      LEFT JOIN departments p ON d.parent_id = p.id
      WHERE d.id = ?
    `).get(id);

    if (!department) {
      return res.status(404).json({ error: '部门不存在' });
    }

    res.json({ department });
  } catch (error) {
    console.error('Get department by id error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const createDepartment = (req, res) => {
  try {
    const { name, parent_id, leader_id, sort_order } = req.body;

    if (!name) {
      return res.status(400).json({ error: '部门名称不能为空' });
    }

    if (parent_id) {
      const parent = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(parent_id);
      if (!parent) {
        return res.status(400).json({ error: '上级部门不存在' });
      }
    }

    global.db.prepare(`
      INSERT INTO departments (name, parent_id, leader_id, sort_order)
      VALUES (?, ?, ?, ?)
    `).run(name, parent_id || null, leader_id || null, sort_order || 0);
    saveDB();

    const result = global.db.exec('SELECT last_insert_rowid() as id');
    const newDepartment = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(result[0].values[0][0]);

    res.status(201).json({
      message: '部门创建成功',
      department: newDepartment
    });
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const updateDepartment = (req, res) => {
  try {
    const { id } = req.params;
    const { name, parent_id, leader_id, sort_order } = req.body;

    const department = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(id);
    if (!department) {
      return res.status(404).json({ error: '部门不存在' });
    }

    if (parent_id !== undefined && parent_id === id) {
      return res.status(400).json({ error: '不能将自己设为上级部门' });
    }

    if (parent_id) {
      const parent = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(parent_id);
      if (!parent) {
        return res.status(400).json({ error: '上级部门不存在' });
      }
    }

    const updates = [];
    const values = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }
    if (parent_id !== undefined) {
      updates.push('parent_id = ?');
      values.push(parent_id);
    }
    if (leader_id !== undefined) {
      updates.push('leader_id = ?');
      values.push(leader_id);
    }
    if (sort_order !== undefined) {
      updates.push('sort_order = ?');
      values.push(sort_order);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    values.push(id);
    global.db.prepare(`UPDATE departments SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    saveDB();

    const updatedDepartment = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(id);

    res.json({
      message: '部门更新成功',
      department: updatedDepartment
    });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const deleteDepartment = (req, res) => {
  try {
    const { id } = req.params;

    const department = global.db.prepare('SELECT * FROM departments WHERE id = ?').get(id);
    if (!department) {
      return res.status(404).json({ error: '部门不存在' });
    }

    const children = global.db.prepare('SELECT COUNT(*) as count FROM departments WHERE parent_id = ?').get(id);
    if (children.count > 0) {
      return res.status(400).json({ error: '该部门下有子部门，无法删除' });
    }

    const users = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE department_id = ?').get(id);
    if (users.count > 0) {
      return res.status(400).json({ error: '该部门下有员工，无法删除' });
    }

    global.db.prepare('DELETE FROM departments WHERE id = ?').run(id);
    saveDB();

    res.json({ message: '部门删除成功' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getDepartments,
  getDepartmentTree,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};
