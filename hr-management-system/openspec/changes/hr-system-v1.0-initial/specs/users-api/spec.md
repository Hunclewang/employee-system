---
spec: users-api
title: 用户管理接口规格
author: 后端开发
created_at: 2026-05-08
updated_at: 2026-05-14
version: 1.0.2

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

| 角色 | 标识 | 权限说明 |
|------|------|----------|
| 管理员 | admin | 所有权限，可直接通过/驳回任何审批 |
| 人事 | hr | 用户管理完整权限，二级审批权限，可查看所有审批历史 |
| 部门负责人 | dept_leader | 一级审批权限，可审批下属员工申请，只能查看本部门员工 |
| 普通员工 | employee | 仅可提交申请和查看自己的申请，只能查看自己 |

### 3.2 用户状态
- active：正常状态，可登录，显示为"启用"
- inactive：停用状态（不可登录），显示为"停用"
- locked：锁定状态（管理员操作，不可登录），显示为"锁定"
- resigned：已离职，不可登录，显示为"已离职"
- pending_resign：待离职状态，可登录但不可提交新申请

**状态标签样式**：
| 状态值 | 显示文本 | 样式 |
|--------|----------|------|
| active | 启用 | 绿色（bg-green-100 text-green-800） |
| inactive | 停用 | 灰色（bg-gray-100 text-gray-800） |
| locked | 锁定 | 红色（bg-red-100 text-red-800） |
| resigned | 已离职 | 橙色（bg-orange-100 text-orange-800） |

### 3.3 用户状态流转
```
active → pending_resign → resigned
     ↓
  inactive/locked
```

### 3.4 离职审批关联规则
- 员工提交离职申请后，状态变为pending_resign
- 审批通过后，状态变为resigned
- 审批驳回后，状态恢复为active

### 3.5 数据校验
- 用户名唯一
- 手机号格式：11位数字
- 邮箱格式验证
- 密码长度至少6位

### 3.6 日志记录规则
- 用户创建：记录创建人ID、创建时间、用户信息
- 用户更新：记录更新人ID、更新时间、更新字段
- 用户删除：记录删除人ID、删除时间、被删除用户信息
- 用户状态变更：记录操作人ID、变更前状态、变更后状态、时间

### 3.7 前端页面访问权限

**页面路由权限配置**：
| 页面 | 路由 | 允许访问的角色 |
|------|------|----------------|
| 仪表盘 | /dashboard | admin, hr |
| 用户管理 | /users | admin, hr |
| 部门管理 | /departments | admin |
| 数据字典 | /data-dicts | admin |
| 员工管理 | /employees | admin, hr, dept_leader, employee |
| 审批管理 | /approvals | admin, hr, dept_leader, employee |
| 个人中心 | /profile | 所有已登录用户 |

**员工管理页面权限说明**：
- admin/hr：可查看所有员工，可进行新增、编辑、删除操作
- dept_leader：可查看本部门员工，可查看员工详情
- employee：只能查看自己的员工信息