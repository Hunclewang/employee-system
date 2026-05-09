---
spec: auth-api
title: 用户认证接口规格
author: 后端开发
created_at: 2026-05-08
version: 1.0.0

---

## 一、接口概述

| API路径 | HTTP方法 | 描述 | 是否需要认证 |
|---------|----------|------|--------------|
| `/api/auth/login` | POST | 用户登录 | 否 |
| `/api/auth/refresh-token` | POST | 刷新access token | 否 |
| `/api/auth/logout` | POST | 用户登出 | 是 |
| `/api/auth/current-user` | GET | 获取当前用户信息 | 是 |
| `/api/auth/change-password` | POST | 修改密码 | 是 |
| `/api/auth/profile` | PUT | 更新个人信息 | 是 |

---

## 二、接口详细规格

### 2.1 POST /api/auth/login

**接口描述**：用户登录接口，验证用户名密码并返回JWT token

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| username | string | 是 | 用户名 |
| password | string | 是 | 密码 |
| rememberMe | boolean | 否 | 是否记住我（默认false） |

**请求示例**：
```json
{
  "username": "admin",
  "password": "admin123",
  "rememberMe": false
}
```

**成功响应** (200)：

| 字段名 | 类型 | 描述 |
|--------|------|------|
| message | string | 提示信息 |
| token | string | JWT access token（有效期2小时） |
| refreshToken | string/null | 刷新token（rememberMe为true时返回，有效期7天） |
| user | object | 用户信息 |
| user.id | number | 用户ID |
| user.username | string | 用户名 |
| user.name | string | 姓名 |
| user.role | string | 角色（admin/hr/dept_leader/employee） |
| user.department_id | number | 部门ID |
| user.phone | string | 手机号 |
| user.email | string | 邮箱 |
| user.avatar | string/null | 头像URL |

**成功响应示例**：
```json
{
  "message": "登录成功",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": null,
  "user": {
    "id": 1,
    "username": "admin",
    "name": "系统管理员",
    "role": "admin",
    "department_id": 1,
    "phone": "13800138000",
    "email": "admin@example.com",
    "avatar": null
  }
}
```

**错误响应**：

| HTTP状态码 | 错误码 | 描述 |
|------------|--------|------|
| 400 | BAD_REQUEST | 用户名和密码不能为空 |
| 401 | AUTH_FAILED | 用户名或密码错误 |
| 401 | AUTH_FAILED | 用户名或密码错误，剩余N次尝试机会 |
| 403 | ACCOUNT_LOCKED | 账户已锁定，请在N分钟后重试 |
| 403 | ACCOUNT_LOCKED | 账户已被锁定，请联系管理员 |
| 403 | ACCOUNT_INACTIVE | 账户已被停用 |
| 500 | SERVER_ERROR | 服务器内部错误 |

---

### 2.2 POST /api/auth/refresh-token

**接口描述**：使用refresh token获取新的access token

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| refreshToken | string | 是 | 刷新token |

**成功响应** (200)：
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 400 | Refresh token is required |
| 401 | Invalid refresh token |
| 401 | Refresh token has expired |
| 401 | User not found or inactive |

---

### 2.3 GET /api/auth/current-user

**接口描述**：获取当前登录用户的详细信息

**请求头**：
- Authorization: Bearer `<token>`

**成功响应** (200)：
```json
{
  "user": {
    "id": 1,
    "username": "admin",
    "name": "系统管理员",
    "role": "admin",
    "department_id": 1,
    "department_name": "总公司",
    "phone": "13800138000",
    "email": "admin@example.com",
    "avatar": null
  }
}
```

---

### 2.4 POST /api/auth/change-password

**接口描述**：修改用户密码

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| oldPassword | string | 是 | 旧密码 |
| newPassword | string | 是 | 新密码（至少6位） |

**成功响应** (200)：
```json
{
  "message": "密码修改成功"
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 400 | 旧密码和新密码不能为空 |
| 400 | 新密码长度至少6位 |
| 401 | 旧密码错误 |

---

### 2.5 PUT /api/auth/profile

**接口描述**：更新个人信息（手机、邮箱、头像）

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| phone | string | 否 | 手机号（11位） |
| email | string | 否 | 邮箱 |
| avatar | string | 否 | 头像URL |

**成功响应** (200)：
```json
{
  "message": "个人信息更新成功"
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 400 | 手机号格式不正确 |
| 400 | 邮箱格式不正确 |
| 400 | 没有要更新的字段 |

---

## 三、业务规则

### 3.1 登录安全策略
- 密码错误5次后，账户锁定30分钟
- 登录成功后，清除失败尝试记录
- JWT access token有效期：2小时
- Refresh token有效期（rememberMe=true）：7天

### 3.2 用户状态规则
- active：正常状态，可登录
- inactive：停用状态，不可登录
- locked：管理员锁定，不可登录
- resigned：已离职，不可登录

### 3.3 密码规则
- 新密码长度至少6位
- 修改密码需要验证旧密码