const { verifyToken } = require('../utils/jwt');

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未授权，请先登录' });
  }

  const token = authHeader.split(' ')[1];
  const decoded = verifyToken(token);

  if (!decoded) {
    return res.status(401).json({ error: 'Token已过期，请重新登录' });
  }

  const user = global.db.prepare('SELECT id, username, name, role, department_id, status FROM users WHERE id = ?').get(decoded.userId);

  if (!user) {
    return res.status(401).json({ error: '用户不存在' });
  }

  if (user.status === 'locked') {
    return res.status(403).json({ error: '账户已被锁定' });
  }

  if (user.status === 'inactive') {
    return res.status(403).json({ error: '账户已被停用' });
  }

  req.user = user;
  next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: '未授权' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: '权限不足' });
    }

    next();
  };
};

module.exports = { authenticate, authorize };
