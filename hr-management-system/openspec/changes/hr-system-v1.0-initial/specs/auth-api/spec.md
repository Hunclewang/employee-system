---
spec: auth-api
title: 用户认证接口规格
author: 后端开发
created_at: 2026-05-08
updated_at: 2026-05-14
version: 1.0.2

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
- 登录失败超过5次，记录安全日志并通知管理员

### 3.2 用户状态规则
- active：正常状态，可登录
- inactive：停用状态，不可登录
- locked：管理员锁定，不可登录
- resigned：已离职，不可登录
- pending_resign：待离职状态，可登录但不可提交新申请

### 3.3 用户状态流转
```
active → pending_resign → resigned
     ↓
  inactive/locked
```

### 3.4 密码规则
- 新密码长度至少6位
- 修改密码需要验证旧密码
- 新密码不能与旧密码相同

### 3.5 RBAC权限模型

| 角色 | 标识 | 权限说明 |
|------|------|----------|
| 管理员 | admin | 所有权限，可直接通过/驳回任何审批 |
| 人事 | hr | 二级审批权限，可查看所有审批历史 |
| 部门负责人 | dept_leader | 一级审批权限，可审批下属员工申请 |
| 普通员工 | employee | 仅可提交申请和查看自己的申请 |

### 3.6 权限规则
- 管理员可以执行任何操作
- 人事可以处理二级审批和查看所有审批历史
- 部门负责人只能审批自己部门员工的申请
- 普通员工只能提交申请，无法审批

### 3.7 日志记录规则
- 登录成功：记录用户ID、用户名、登录时间、IP地址
- 登录失败：记录用户名、失败原因、尝试次数、IP地址
- 密码修改：记录用户ID、修改时间
- 个人信息更新：记录用户ID、更新字段、更新时间
- 权限校验失败：记录用户ID、访问路径、失败原因、时间

### 3.8 Token过期处理
- 后端API响应401状态码表示token无效或已过期
- 前端API拦截器捕获401响应时：
  1. 清除localStorage中的token、refreshToken、user
  2. 跳转到登录页面，URL参数添加`?expired=true`
  3. 登录页面检测到`expired=true`参数时显示提示："登录已过期，请重新登录"

**前端401响应处理流程**：
```
API请求 → 收到401响应 → 清除本地认证信息 → 跳转/login?expired=true → 显示过期提示
```

**登录页面过期提示**：
- 检测URL参数：`useSearchParams`获取`expired`值
- 显示黄色警告框：`bg-yellow-100 border-yellow-400 text-yellow-700`
- 提示文本："登录已过期，请重新登录"