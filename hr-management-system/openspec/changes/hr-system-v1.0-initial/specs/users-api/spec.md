---
spec: users-api
title: 用户管理接口规格
author: 后端开发
created_at: 2026-05-08
version: 1.0.0

---

## 一、接口概述

| API路径 | HTTP方法 | 描述 | 是否需要认证 | 权限 |
|---------|----------|------|--------------|------|
| `/api/users` | GET | 获取用户列表 | 是 | admin/hr |
| `/api/users/:id` | GET | 获取用户详情 | 是 | admin/hr |
| `/api/users` | POST | 新增用户 | 是 | admin/hr |
| `/api/users/:id` | PUT | 更新用户 | 是 | admin/hr |
| `/api/users/:id` | DELETE | 删除用户 | 是 | admin |

---

## 二、接口详细规格

### 2.1 GET /api/users

**接口描述**：获取用户列表，支持分页和筛选

**请求参数**（Query）：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| page | number | 否 | 页码，默认1 |
| pageSize | number | 否 | 每页数量，默认10 |
| name | string | 否 | 姓名模糊搜索 |
| department_id | number | 否 | 部门ID筛选 |
| status | string | 否 | 状态筛选（逗号分隔） |

**成功响应** (200)：
```json
{
  "data": [
    {
      "id": 1,
      "username": "admin",
      "name": "系统管理员",
      "role": "admin",
      "role_label": "管理员",
      "department_id": 1,
      "department_name": "总公司",
      "status": "active",
      "status_label": "启用",
      "position": null,
      "level": null,
      "phone": "13800138000",
      "email": "admin@example.com",
      "created_at": "2026-05-01T10:00:00Z"
    }
  ],
  "total": 10,
  "page": 1,
  "pageSize": 10
}
```

---

### 2.2 GET /api/users/:id

**接口描述**：获取单个用户详情

**成功响应** (200)：
```json
{
  "id": 1,
  "username": "admin",
  "name": "系统管理员",
  "role": "admin",
  "role_label": "管理员",
  "department_id": 1,
  "department_name": "总公司",
  "manager_id": null,
  "manager_name": null,
  "position": null,
  "position_label": null,
  "level": null,
  "level_label": null,
  "gender": null,
  "gender_label": null,
  "hire_date": null,
  "status": "active",
  "status_label": "启用",
  "phone": "13800138000",
  "email": "admin@example.com",
  "avatar": null,
  "created_at": "2026-05-01T10:00:00Z",
  "updated_at": "2026-05-01T10:00:00Z"
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 404 | 用户不存在 |

---

### 2.3 POST /api/users

**接口描述**：新增用户

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| username | string | 是 | 用户名（唯一） |
| password | string | 是 | 密码（至少6位） |
| name | string | 是 | 姓名 |
| role | string | 是 | 角色（admin/hr/dept_leader/employee） |
| department_id | number | 是 | 部门ID |
| manager_id | number | 否 | 直属上级ID |
| position | string | 否 | 岗位 |
| level | string | 否 | 级别 |
| gender | string | 否 | 性别（male/female） |
| phone | string | 否 | 手机号 |
| email | string | 否 | 邮箱 |

**成功响应** (201)：
```json
{
  "message": "用户创建成功",
  "user": {
    "id": 10,
    "username": "newuser",
    "name": "新用户",
    "role": "employee",
    "department_id": 2
  }
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 400 | 用户名为空 |
| 400 | 密码长度至少6位 |
| 400 | 用户已存在 |
| 400 | 部门不存在 |

---

### 2.4 PUT /api/users/:id

**接口描述**：更新用户信息

**请求参数**：

| 参数名 | 类型 | 必填 | 描述 |
|--------|------|------|------|
| name | string | 否 | 姓名 |
| role | string | 否 | 角色 |
| department_id | number | 否 | 部门ID |
| manager_id | number | 否 | 直属上级ID |
| position | string | 否 | 岗位 |
| level | string | 否 | 级别 |
| gender | string | 否 | 性别 |
| phone | string | 否 | 手机号 |
| email | string | 否 | 邮箱 |
| status | string | 否 | 状态（active/inactive） |

**成功响应** (200)：
```json
{
  "message": "用户更新成功"
}
```

---

### 2.5 DELETE /api/users/:id

**接口描述**：删除用户（物理删除）

**成功响应** (200)：
```json
{
  "message": "用户删除成功"
}
```

**错误响应**：

| HTTP状态码 | 描述 |
|------------|------|
| 403 | 无法删除管理员 |
| 404 | 用户不存在 |

---

## 三、业务规则

### 3.1 角色权限
- admin：完整权限
- hr：用户管理完整权限，部门管理只读
- dept_leader：只能查看本部门员工
- employee：只能查看自己

### 3.2 用户状态
- active：正常状态
- inactive：停用状态（不可登录）
- locked：锁定状态（管理员操作）
- resigned：已离职

### 3.3 数据校验
- 用户名唯一
- 手机号格式：11位数字
- 邮箱格式验证