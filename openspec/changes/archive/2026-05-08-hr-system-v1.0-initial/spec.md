---
spec: hr-system-v1.0-initial
title: HR管理系统V1.0 - 基础功能实现
version: 1.0.0
status: completed

## 1. 功能范围

本规范定义HR管理系统V1.0版本的基础功能实现，包括：

- 用户认证与安全
- 用户管理
- 员工管理
- 部门管理
- 数据字典
- 个人中心
- 审批流程（基础）

## 2. 技术架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                      │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │   Pages     │ │ Components  │ │    Stores/Utils     │  │
│  │ Login       │ │ Layout      │ │ authStore          │  │
│  │ Dashboard   │ │ ConfirmDialog│ │ api.js             │  │
│  │ UserMgmt    │ │             │ │                     │  │
│  │ EmpMgmt     │ │             │ │                     │  │
│  │ DeptMgmt    │ │             │ │                     │  │
│  │ DataDict    │ │             │ │                     │  │
│  │ Profile     │ │             │ │                     │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
└─────────────────────────┬───────────────────────────────────┘
                          │ HTTP/JSON
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend (Express)                     │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────┐  │
│  │   Routes    │ │ Controllers │ │   Middleware        │  │
│  │ auth.js     │ │ authCtrl    │ │ auth.js            │  │
│  │ users.js    │ │ userCtrl    │ │                     │  │
│  │ empRoutes   │ │ empCtrl     │ │                     │  │
│  │ dept.js     │ │ deptCtrl    │ │                     │  │
│  │ dataDicts   │ │ dictCtrl    │ │                     │  │
│  └─────────────┘ └─────────────┘ └─────────────────────┘  │
│                          │                                 │
│                          ▼                                 │
│                   ┌─────────────┐                          │
│                   │  SQLite DB  │                          │
│                   │ hr-system.db│                          │
│                   └─────────────┘                          │
└─────────────────────────────────────────────────────────────┘
```

## 3. 核心功能规范

### 3.1 用户认证

| 功能 | 描述 | 状态 |
|------|------|------|
| 登录 | 用户名+密码登录 | ✅ |
| 密码锁定 | 5次错误锁定30分钟 | ✅ |
| 记住我 | 7天自动登录 | ✅ |
| JWT | 2小时有效期 | ✅ |
| 刷新Token | 过期前刷新 | ✅ |

### 3.2 用户管理

| 功能 | 描述 | 状态 |
|------|------|------|
| 列表 | 分页显示用户 | ✅ |
| 搜索 | 姓名模糊搜索 | ✅ |
| 筛选 | 部门/状态筛选 | ✅ |
| 新增/编辑 | 用户表单 | ✅ |
| 状态切换 | 启用/停用 | ✅ |
| 删除确认 | 自定义对话框 | ✅ |

### 3.3 员工管理

| 功能 | 描述 | 状态 |
|------|------|------|
| 列表 | 完整字段展示 | ✅ |
| 搜索筛选 | 多条件筛选 | ✅ |
| 新增 | 工号自动生成 | ✅ |
| 编辑 | 完整字段编辑 | ✅ |
| 详情 | 含审批历史 | ✅ |
| 离职处理 | 权限控制 | ✅ |
| 批量导入 | Excel/CSV | ✅ |
| 导出 | 勾选导出 | ✅ |

### 3.4 审批流程

| 功能 | 描述 | 状态 |
|------|------|------|
| 离职申请 | 员工提交申请 | ✅ |
| 审批人 | 直属上级+人事 | ✅ |
| 审批历史 | 记录查询 | ✅ |

## 4. 数据库规范

### 4.1 用户表 (users)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY | 主键 |
| username | TEXT | UNIQUE NOT NULL | 用户名 |
| password | TEXT | NOT NULL | 加密密码 |
| name | TEXT | NOT NULL | 姓名 |
| employee_id | TEXT | UNIQUE | 工号 |
| gender | TEXT | CHECK | 性别 |
| role | TEXT | CHECK | 角色 |
| department_id | INTEGER | FOREIGN KEY | 部门ID |
| manager_id | INTEGER | FOREIGN KEY | 直属上级 |
| position | TEXT | - | 岗位 |
| level | TEXT | - | 级别 |
| hire_date | DATETIME | - | 入职时间 |
| status | TEXT | DEFAULT 'active' | 状态 |
| phone | TEXT | - | 手机 |
| email | TEXT | - | 邮箱 |

### 4.2 审批表 (approvals)

| 字段 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | INTEGER | PRIMARY KEY | 主键 |
| type | TEXT | CHECK | 审批类型 |
| applicant_id | INTEGER | FOREIGN KEY | 申请人ID |
| applicant_name | TEXT | NOT NULL | 申请人姓名 |
| department_id | INTEGER | FOREIGN KEY | 部门ID |
| manager_id | INTEGER | FOREIGN KEY | 直属上级 |
| hr_id | INTEGER | FOREIGN KEY | 人事经理 |
| status | TEXT | DEFAULT 'pending' | 状态 |
| reason | TEXT | - | 申请原因 |

## 5. API规范

### 5.1 认证接口

| 方法 | 路径 | 描述 |
|------|------|------|
| POST | /api/auth/login | 登录 |
| POST | /api/auth/refresh | 刷新token |
| POST | /api/auth/logout | 退出 |

### 5.2 员工接口

| 方法 | 路径 | 描述 | 权限 |
|------|------|------|------|
| GET | /api/employees | 获取列表 | all |
| GET | /api/employees/:id | 获取详情 | all |
| POST | /api/employees | 新增 | admin/hr |
| PUT | /api/employees/:id | 更新 | admin/hr |
| DELETE | /api/employees/:id | 删除 | admin/hr |
| POST | /api/employees/:id/resign | 离职申请 | all |
| POST | /api/employees/import | 批量导入 | admin/hr |
| GET | /api/employees/export | 导出 | admin/hr |

## 6. 权限规范

| 角色 | 用户管理 | 员工管理 | 部门管理 | 数据字典 |
|------|----------|----------|----------|----------|
| admin | 完整 | 完整 | 完整 | 完整 |
| hr | 完整 | 完整 | 只读 | 只读 |
| dept_leader | - | 只读 | - | - |
| employee | - | 仅自己 | - | - |

## 7. 部署规范

- **前端**：`npm run dev` → http://localhost:3000
- **后端**：`npm start` → http://localhost:3001
- **数据库**：SQLite文件存储于 `backend/db/hr-system.db`

## 8. 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 人事 | hr001 | admin123 |
