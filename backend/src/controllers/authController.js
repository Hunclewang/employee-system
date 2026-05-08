const bcrypt = require('bcryptjs');
const { saveDB } = require('../db/init');

const MAX_ATTEMPTS = 5;
const LOCK_DURATION = 30 * 60 * 1000;

const getLoginAttempts = (username) => {
  return global.db.prepare('SELECT * FROM login_attempts WHERE username = ?').get(username);
};

const updateLoginAttempts = (username, attempts, lockedUntil = null) => {
  global.db.prepare('DELETE FROM login_attempts WHERE username = ?').run(username);
  global.db.prepare('INSERT INTO login_attempts (username, attempts, locked_until) VALUES (?, ?, ?)')
    .run(username, attempts, lockedUntil);
  saveDB();
};

const clearLoginAttempts = (username) => {
  global.db.prepare('DELETE FROM login_attempts WHERE username = ?').run(username);
  saveDB();
};

const login = async (req, res) => {
  try {
    const { username, password, rememberMe } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: '用户名和密码不能为空' });
    }

    const attempts = getLoginAttempts(username);

    if (attempts && attempts.locked_until) {
      const lockedUntil = new Date(attempts.locked_until);
      if (lockedUntil > new Date()) {
        const remainingMinutes = Math.ceil((lockedUntil - new Date()) / 60000);
        return res.status(403).json({
          error: `账户已锁定，请在 ${remainingMinutes} 分钟后重试`
        });
      } else {
        clearLoginAttempts(username);
      }
    }

    const user = global.db.prepare('SELECT * FROM users WHERE username = ?').get(username);

    if (!user) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    if (user.status === 'locked') {
      return res.status(403).json({ error: '账户已被锁定，请联系管理员' });
    }

    if (user.status === 'inactive') {
      return res.status(403).json({ error: '账户已被停用' });
    }

    const isPasswordValid = bcrypt.compareSync(password, user.password);

    if (!isPasswordValid) {
      const currentAttempts = (attempts?.attempts || 0) + 1;

      if (currentAttempts >= MAX_ATTEMPTS) {
        const lockedUntil = new Date(Date.now() + LOCK_DURATION).toISOString();
        updateLoginAttempts(username, currentAttempts, lockedUntil);
        return res.status(403).json({
          error: `密码错误次数过多，账户已锁定30分钟`
        });
      }

      updateLoginAttempts(username, currentAttempts);
      const remainingAttempts = MAX_ATTEMPTS - currentAttempts;
      return res.status(401).json({
        error: `用户名或密码错误，剩余 ${remainingAttempts} 次尝试机会`
      });
    }

    clearLoginAttempts(username);

    const tokenPayload = {
      userId: user.id,
      username: user.username,
      role: user.role
    };

    const { generateToken, generateRefreshToken } = require('../utils/jwt');
    const token = generateToken(tokenPayload);
    const refreshToken = rememberMe ? generateRefreshToken(tokenPayload) : null;

    if (refreshToken) {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      global.db.prepare('DELETE FROM refresh_tokens WHERE user_id = ?').run(user.id);
      global.db.prepare('INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)')
        .run(user.id, refreshToken, expiresAt);
      saveDB();
    }

    res.json({
      message: '登录成功',
      token,
      refreshToken: rememberMe ? refreshToken : null,
      user: {
        id: user.id,
        username: user.username,
        name: user.name,
        role: user.role,
        department_id: user.department_id,
        phone: user.phone,
        email: user.email,
        avatar: user.avatar
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const refreshTokenHandler = (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    return res.status(400).json({ error: 'Refresh token is required' });
  }

  const storedToken = global.db.prepare('SELECT * FROM refresh_tokens WHERE token = ?').get(refreshToken);

  if (!storedToken) {
    return res.status(401).json({ error: 'Invalid refresh token' });
  }

  if (new Date(storedToken.expires_at) < new Date()) {
    global.db.prepare('DELETE FROM refresh_tokens WHERE token = ?').run(refreshToken);
    saveDB();
    return res.status(401).json({ error: 'Refresh token has expired' });
  }

  const user = global.db.prepare('SELECT id, username, role FROM users WHERE id = ?').get(storedToken.user_id);

  if (!user || user.status !== 'active') {
    return res.status(401).json({ error: 'User not found or inactive' });
  }

  const tokenPayload = {
    userId: user.id,
    username: user.username,
    role: user.role
  };

  const { generateToken } = require('../utils/jwt');
  const newToken = generateToken(tokenPayload);

  res.json({
    token: newToken
  });
};

const getCurrentUser = (req, res) => {
  try {
    const user = global.db.prepare(`
      SELECT u.id, u.username, u.name, u.role, u.department_id, u.phone, u.email, u.avatar,
             d.name as department_name
      FROM users u
      LEFT JOIN departments d ON u.department_id = d.id
      WHERE u.id = ?
    `).get(req.user.id);

    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const changePassword = (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ error: '旧密码和新密码不能为空' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: '新密码长度至少6位' });
    }

    const user = global.db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);

    if (!bcrypt.compareSync(oldPassword, user.password)) {
      return res.status(401).json({ error: '旧密码错误' });
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10);
    global.db.prepare('UPDATE users SET password = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
      .run(hashedPassword, req.user.id);
    saveDB();

    res.json({ message: '密码修改成功' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

const updateProfile = (req, res) => {
  try {
    const { phone, email, avatar } = req.body;
    const userId = req.user.id;

    if (phone && !/^1[3-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ error: '手机号格式不正确' });
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: '邮箱格式不正确' });
    }

    const updates = [];
    const values = [];

    if (phone !== undefined) {
      updates.push('phone = ?');
      values.push(phone);
    }
    if (email !== undefined) {
      updates.push('email = ?');
      values.push(email);
    }
    if (avatar !== undefined) {
      updates.push('avatar = ?');
      values.push(avatar);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: '没有要更新的字段' });
    }

    updates.push('updated_at = CURRENT_TIMESTAMP');
    values.push(userId);

    global.db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    saveDB();

    res.json({ message: '个人信息更新成功' });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: '服务器内部错误' });
  }
};

module.exports = {
  login,
  refreshTokenHandler,
  getCurrentUser,
  changePassword,
  updateProfile
};
