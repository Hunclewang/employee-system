---
spec: hr-system-v1.0-initial
title: HR管理系统V1.0 - 技术规格概述
author: 技术负责人
created_at: 2026-05-08
version: 1.0.0
status: completed

---

## 一、变更概述

本变更实现HR管理系统V1.0的基础功能，包括用户认证、用户管理、员工管理、部门管理、数据字典和个人中心模块。

## 二、技术架构

### 2.1 架构图

```
┌─────────────────────────────────────────────────────────────┐
│                      前端层 (React)                          │
│  ┌─────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────┐    │
│  │  Login  │ │ Dashboard│ │  Users   │ │  Employees   │    │
│  └────┬────┘ └────┬─────┘ └────┬─────┘ └──────┬───────┘    │
│       │           │            │              │             │
└───────┼───────────┼────────────┼──────────────┼─────────────┘
        │           │            │              │
        ▼           ▼            ▼              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API层 (Express)                        │
│  /api/auth       /api/users     /api/employees    /api/...  │
└───────┬─────────────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────────────────────┐
│                    数据层 (SQLite)                           │
│  users | departments | data_dicts | approvals | login_attempts│
└─────────────────────────────────────────────────────────────┘
```

### 2.2 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React | 18 |
| 样式 | Tailwind CSS | 3 |
| 构建工具 | Vite | 5 |
| 状态管理 | Zustand | 4 |
| 路由 | React Router | 6 |
| HTTP客户端 | Axios | 1 |
| 后端框架 | Express | 4 |
| 数据库 | SQLite (sql.js) | 1 |
| 认证 | JWT | 9 |
| 密码加密 | bcryptjs | 2 |

## 三、模块清单

| 模块 | API规格 | UI规格 | 状态 |
|------|----------|--------|------|
| 用户认证 | specs/auth-api/spec.md | specs/login-ui/spec.md | ✅ |
| 用户管理 | specs/users-api/spec.md | - | ✅ |
| 员工管理 | specs/employees-api/spec.md | - | ✅ |
| 部门管理 | - | - | ✅ |
| 数据字典 | - | - | ✅ |
| 个人中心 | - | - | ✅ |

## 四、数据库设计

### 4.1 核心表结构

**users表**（用户/员工信息）：
- id: INTEGER PRIMARY KEY
- username: TEXT UNIQUE
- password: TEXT (bcrypt加密)
- name: TEXT
- employee_id: TEXT UNIQUE
- gender: TEXT (male/female)
- role: TEXT (admin/hr/dept_leader/employee)
- department_id: INTEGER
- manager_id: INTEGER
- position: TEXT
- level: TEXT
- hire_date: DATETIME
- status: TEXT (active/inactive/locked/resigned)
- phone: TEXT
- email: TEXT
- avatar: TEXT

**departments表**（部门信息）：
- id: INTEGER PRIMARY KEY
- name: TEXT UNIQUE
- parent_id: INTEGER
- leader_id: INTEGER
- sort_order: INTEGER

**approvals表**（审批记录）：
- id: INTEGER PRIMARY KEY
- type: TEXT (resign)
- applicant_id: INTEGER
- applicant_name: TEXT
- department_id: INTEGER
- manager_id: INTEGER
- hr_id: INTEGER
- status: TEXT (pending/approved/rejected)
- reason: TEXT

## 五、安全规范

| 安全项 | 措施 |
|--------|------|
| 密码存储 | 使用bcrypt加密 |
| Token认证 | JWT，有效期2小时 |
| 登录安全 | 5次失败锁定30分钟 |
| 接口保护 | 路由守卫验证token |
| 密码传输 | HTTPS（生产环境） |

## 六、部署说明

### 6.1 开发环境

```bash
# 后端
cd backend
npm install
npm start    # http://localhost:3001

# 前端
cd frontend
npm install
npm run dev  # http://localhost:3000
```

### 6.2 默认账户

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 管理员 |
| hr001 | admin123 | 人事经理 |

---

## 七、相关文档

| 文档 | 路径 | 负责人 |
|------|------|--------|
| 业务提案 | proposal.md | 产品经理 |
| 任务清单 | tasks.md | 技术负责人 |
| 认证API规格 | specs/auth-api/spec.md | 后端开发 |
| 登录UI规格 | specs/login-ui/spec.md | 前端开发 |
| 用户API规格 | specs/users-api/spec.md | 后端开发 |
| 员工API规格 | specs/employees-api/spec.md | 后端开发 |