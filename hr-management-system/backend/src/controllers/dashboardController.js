const getDashboardStats = (req, res) => {
  try {
    const activeCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE status = "active"').get().count;
    const resignedCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE status = "resigned"').get().count;
    
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const newHireCount = global.db.prepare(
      'SELECT COUNT(*) as count FROM users WHERE strftime("%Y-%m", hire_date) = ?'
    ).get(currentMonth).count;

    res.json({
      data: {
        active_count: activeCount,
        resigned_count: resignedCount,
        new_hire_count: newHireCount
      },
      message: '获取成功'
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getDepartmentDistribution = (req, res) => {
  try {
    const distribution = global.db.prepare(`
      SELECT d.name as department_name, COUNT(u.id) as count
      FROM departments d
      LEFT JOIN users u ON d.id = u.department_id AND u.status = "active"
      GROUP BY d.id, d.name
      ORDER BY d.sort_order
    `).all();

    res.json({
      data: distribution,
      message: '获取成功'
    });
  } catch (error) {
    console.error('Get department distribution error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getPositionLevelDistribution = (req, res) => {
  try {
    const positions = global.db.prepare(`
      SELECT u.position, pos.label, COUNT(u.id) as count
      FROM users u
      LEFT JOIN data_dicts pos ON u.position = pos.value AND pos.type = 'position'
      WHERE u.status = "active" AND u.position IS NOT NULL
      GROUP BY u.position, pos.label
      ORDER BY pos.sort_order
    `).all();

    const levels = global.db.prepare(`
      SELECT u.level, lvl.label, COUNT(u.id) as count
      FROM users u
      LEFT JOIN data_dicts lvl ON u.level = lvl.value AND lvl.type = 'level'
      WHERE u.status = "active" AND u.level IS NOT NULL
      GROUP BY u.level, lvl.label
      ORDER BY lvl.sort_order
    `).all();

    res.json({
      data: {
        positions: positions.map(p => ({
          position: p.position,
          label: p.label || p.position,
          count: p.count
        })),
        levels: levels.map(l => ({
          level: l.level,
          label: l.label || l.level,
          count: l.count
        }))
      },
      message: '获取成功'
    });
  } catch (error) {
    console.error('Get position level distribution error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const getHireResignTrend = (req, res) => {
  try {
    const now = new Date();
    const result = [];

    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      const hireCount = global.db.prepare(
        'SELECT COUNT(*) as count FROM users WHERE strftime("%Y-%m", hire_date) = ?'
      ).get(month).count;

      const resignCount = global.db.prepare(
        'SELECT COUNT(*) as count FROM approvals WHERE type = "resign" AND status = "approved" AND strftime("%Y-%m", updated_at) = ?'
      ).get(month).count;

      result.push({
        month,
        hire_count: hireCount,
        resign_count: resignCount
      });
    }

    res.json({
      data: result,
      message: '获取成功'
    });
  } catch (error) {
    console.error('Get hire resign trend error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getDashboardStats,
  getDepartmentDistribution,
  getPositionLevelDistribution,
  getHireResignTrend
};