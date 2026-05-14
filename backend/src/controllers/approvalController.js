const { saveDB } = require('../db/init');

const getPendingApprovals = (req, res) => {
  try {
    const currentUser = req.user;
    let query = `
      SELECT a.*, u.name as applicant_name, d.name as department_name,
             m.name as manager_name, hr.name as hr_name
      FROM approvals a
      LEFT JOIN users u ON a.applicant_id = u.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users m ON a.manager_id = m.id
      LEFT JOIN users hr ON a.hr_id = hr.id
      WHERE a.status = 'pending' OR a.status = 'manager_approved'
    `;
    const params = [];

    if (currentUser.role === 'dept_leader') {
      query += ' AND a.manager_id = ?';
      params.push(currentUser.id);
    } else if (currentUser.role === 'hr') {
      query += ' AND a.status = "manager_approved"';
    }

    query += ' ORDER BY a.created_at DESC';

    const approvals = global.db.prepare(query).all(...params);

    res.json({ data: approvals });
  } catch (error) {
    console.error('Get pending approvals error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getMyApprovals = (req, res) => {
  try {
    const currentUser = req.user;
    
    const approvals = global.db.prepare(`
      SELECT a.*, u.name as applicant_name, d.name as department_name,
             m.name as manager_name, hr.name as hr_name
      FROM approvals a
      LEFT JOIN users u ON a.applicant_id = u.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users m ON a.manager_id = m.id
      LEFT JOIN users hr ON a.hr_id = hr.id
      WHERE a.applicant_id = ?
      ORDER BY a.created_at DESC
    `).all(currentUser.id);

    res.json({ data: approvals });
  } catch (error) {
    console.error('Get my approvals error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getApprovalHistory = (req, res) => {
  try {
    const { applicant_id, status } = req.query;
    
    let query = `
      SELECT a.*, u.name as applicant_name, d.name as department_name,
             m.name as manager_name, hr.name as hr_name
      FROM approvals a
      LEFT JOIN users u ON a.applicant_id = u.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users m ON a.manager_id = m.id
      LEFT JOIN users hr ON a.hr_id = hr.id
      WHERE 1=1
    `;
    const params = [];

    if (applicant_id) {
      query += ' AND a.applicant_id = ?';
      params.push(applicant_id);
    }
    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    query += ' ORDER BY a.created_at DESC';

    const approvals = global.db.prepare(query).all(...params);

    res.json({ data: approvals });
  } catch (error) {
    console.error('Get approval history error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getApprovalById = (req, res) => {
  try {
    const { id } = req.params;
    const currentUser = req.user;

    const approval = global.db.prepare(`
      SELECT a.*, u.name as applicant_name, u.employee_id, u.position, u.level,
             d.name as department_name,
             m.name as manager_name, hr.name as hr_name
      FROM approvals a
      LEFT JOIN users u ON a.applicant_id = u.id
      LEFT JOIN departments d ON a.department_id = d.id
      LEFT JOIN users m ON a.manager_id = m.id
      LEFT JOIN users hr ON a.hr_id = hr.id
      WHERE a.id = ?
    `).get(id);

    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    if (currentUser.role !== 'admin' && currentUser.role !== 'hr' && 
        currentUser.id !== approval.applicant_id && 
        currentUser.id !== approval.manager_id) {
      return res.status(403).json({ error: '权限不足' });
    }

    res.json({ data: approval });
  } catch (error) {
    console.error('Get approval by id error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const approveApproval = (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const currentUser = req.user;

    const approval = global.db.prepare('SELECT * FROM approvals WHERE id = ?').get(id);
    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    if (approval.status === 'approved') {
      return res.status(400).json({ error: '该审批已通过' });
    }

    if (approval.status === 'rejected') {
      return res.status(400).json({ error: '该审批已被驳回' });
    }

    if (currentUser.role === 'dept_leader') {
      if (currentUser.id !== approval.manager_id) {
        return res.status(403).json({ error: '您不是该申请的直属上级' });
      }

      global.db.prepare(`
        UPDATE approvals SET status = 'manager_approved', manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(comment || '', id);
      saveDB();

      res.json({ message: '一级审批已通过，等待人事审批' });
    } else if (currentUser.role === 'hr' || currentUser.role === 'admin') {
      global.db.prepare(`
        UPDATE approvals SET status = 'approved', hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(comment || '', id);
      
      global.db.prepare('UPDATE users SET status = "resigned", updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(approval.applicant_id);
      saveDB();

      res.json({ message: '审批已通过，员工已离职' });
    } else {
      res.status(403).json({ error: '权限不足' });
    }
  } catch (error) {
    console.error('Approve approval error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const rejectApproval = (req, res) => {
  try {
    const { id } = req.params;
    const { comment } = req.body;
    const currentUser = req.user;

    const approval = global.db.prepare('SELECT * FROM approvals WHERE id = ?').get(id);
    if (!approval) {
      return res.status(404).json({ error: '审批记录不存在' });
    }

    if (approval.status === 'approved') {
      return res.status(400).json({ error: '该审批已通过，无法驳回' });
    }

    if (approval.status === 'rejected') {
      return res.status(400).json({ error: '该审批已被驳回' });
    }

    if (currentUser.role === 'dept_leader' && currentUser.id !== approval.manager_id) {
      return res.status(403).json({ error: '您不是该申请的直属上级' });
    }

    if (currentUser.role === 'hr' && approval.status !== 'manager_approved') {
      return res.status(400).json({ error: '请先等待直属上级审批' });
    }

    if (currentUser.role === 'dept_leader') {
      global.db.prepare(`
        UPDATE approvals SET status = 'rejected', manager_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(comment || '', id);
    } else {
      global.db.prepare(`
        UPDATE approvals SET status = 'rejected', hr_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?
      `).run(comment || '', id);
    }

    global.db.prepare('UPDATE users SET status = "active", updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(approval.applicant_id);
    saveDB();

    res.json({ message: '审批已驳回，员工状态已恢复' });
  } catch (error) {
    console.error('Reject approval error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getPendingApprovals,
  getMyApprovals,
  getApprovalHistory,
  getApprovalById,
  approveApproval,
  rejectApproval
};