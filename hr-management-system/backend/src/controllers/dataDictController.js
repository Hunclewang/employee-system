const { saveDB } = require('../db/init');

const getDataDicts = (req, res) => {
  try {
    const { type } = req.query;

    let whereClause = '';
    const params = [];

    if (type) {
      whereClause = 'WHERE type = ?';
      params.push(type);
    }

    const dicts = global.db.prepare(`
      SELECT * FROM data_dicts ${whereClause} ORDER BY type, sort_order
    `).all(...params);

    const grouped = dicts.reduce((acc, dict) => {
      if (!acc[dict.type]) {
        acc[dict.type] = [];
      }
      acc[dict.type].push({
        value: dict.value,
        label: dict.label,
        sort_order: dict.sort_order
      });
      return acc;
    }, {});

    res.json({ data: grouped });
  } catch (error) {
    console.error('Get data dicts error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const createDataDict = (req, res) => {
  try {
    const { type, value, label, sort_order } = req.body;

    if (!type || !value || !label) {
      return res.status(400).json({ error: '类型、值、标签不能为空' });
    }

    const existing = global.db.prepare('SELECT * FROM data_dicts WHERE type = ? AND value = ?').get(type, value);
    if (existing) {
      return res.status(400).json({ error: '该字典项已存在' });
    }

    global.db.prepare(`
      INSERT INTO data_dicts (type, value, label, sort_order)
      VALUES (?, ?, ?, ?)
    `).run(type, value, label, sort_order || 0);
    saveDB();

    res.status(201).json({
      message: '字典项创建成功',
      data: {
        value,
        label,
        sort_order: sort_order || 0
      }
    });
  } catch (error) {
    console.error('Create data dict error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const updateDataDict = (req, res) => {
  try {
    const { type, value } = req.params;
    const { label, sort_order } = req.body;

    const dict = global.db.prepare('SELECT * FROM data_dicts WHERE type = ? AND value = ?').get(type, value);
    if (!dict) {
      return res.status(404).json({ error: '字典项不存在' });
    }

    const updates = [];
    const values = [];

    if (label !== undefined) {
      updates.push('label = ?');
      values.push(label);
    }
    if (sort_order !== undefined) {
      updates.push('sort_order = ?');
      values.push(sort_order);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    values.push(type, value);
    global.db.prepare(`UPDATE data_dicts SET ${updates.join(', ')} WHERE type = ? AND value = ?`).run(...values);
    saveDB();

    res.json({ message: '字典项更新成功' });
  } catch (error) {
    console.error('Update data dict error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const deleteDataDict = (req, res) => {
  try {
    const { type, value } = req.params;

    const dict = global.db.prepare('SELECT * FROM data_dicts WHERE type = ? AND value = ?').get(type, value);
    if (!dict) {
      return res.status(404).json({ error: '字典项不存在' });
    }

    global.db.prepare('DELETE FROM data_dicts WHERE type = ? AND value = ?').run(type, value);
    saveDB();

    res.json({ message: '字典项删除成功' });
  } catch (error) {
    console.error('Delete data dict error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  getDataDicts,
  createDataDict,
  updateDataDict,
  deleteDataDict
};
