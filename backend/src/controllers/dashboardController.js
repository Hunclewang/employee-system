const getStats = (req, res) => {
  try {
    const activeCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE status = "active"').get();
    const resignedCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE status = "resigned"').get();
    
    const now = new Date();
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const newHireCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE hire_date LIKE ? AND status = "active"').get(`${currentMonth}%`);

    const data = {
      active_count: activeCount.count,
      resigned_count: resignedCount.count,
      new_hire_count: newHireCount.count
    };

    res.json({ success: true, data });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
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

    res.json({ success: true, data: distribution });
  } catch (error) {
    console.error('Get department distribution error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
};

const getPositionLevelDistribution = (req, res) => {
  try {
    const allDicts = global.db.prepare('SELECT * FROM data_dicts').all();
    
    const positionDicts = allDicts.filter(d => d.type === 'position');
    const levelDicts = allDicts.filter(d => d.type === 'level');
    
    const activeUsers = global.db.prepare('SELECT position, level FROM users WHERE status = "active"').all();
    
    const positions = positionDicts.map(pos => {
      const count = activeUsers.filter(u => u.position === pos.value).length;
      return { label: pos.label, count };
    }).sort((a, b) => {
      const aIdx = positionDicts.findIndex(p => p.label === a.label);
      const bIdx = positionDicts.findIndex(p => p.label === b.label);
      return positionDicts[aIdx]?.sort_order - positionDicts[bIdx]?.sort_order;
    });

    const levels = levelDicts.map(lvl => {
      const count = activeUsers.filter(u => u.level === lvl.value).length;
      return { label: lvl.label, count };
    }).sort((a, b) => {
      const aIdx = levelDicts.findIndex(l => l.label === a.label);
      const bIdx = levelDicts.findIndex(l => l.label === b.label);
      return levelDicts[aIdx]?.sort_order - levelDicts[bIdx]?.sort_order;
    });

    res.json({ success: true, data: { positions, levels } });
  } catch (error) {
    console.error('Get position level distribution error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
};

const getHireResignTrend = (req, res) => {
  try {
    const now = new Date();
    const trend = [];
    
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const monthLabel = `${date.getMonth() + 1}月`;

      const hireCount = global.db.prepare('SELECT COUNT(*) as count FROM users WHERE hire_date LIKE ?').get(`${month}%`);
      const resignCount = global.db.prepare(`
        SELECT COUNT(*) as count 
        FROM approvals 
        WHERE status = "approved" AND updated_at LIKE ?
      `).get(`${month}%`);

      trend.push({
        month: monthLabel,
        hire_count: hireCount.count,
        resign_count: resignCount.count
      });
    }

    res.json({ success: true, data: trend });
  } catch (error) {
    console.error('Get hire resign trend error:', error);
    res.status(500).json({ success: false, error: '服务器内部错误' });
  }
};

module.exports = {
  getStats,
  getDepartmentDistribution,
  getPositionLevelDistribution,
  getHireResignTrend
};