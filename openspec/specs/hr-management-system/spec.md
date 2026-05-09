---
spec: hr-management-system
version: 1.0.0
title: HR管理系统 - 全栈员工管理平台
description: |
  基于React + Node.js + SQLite构建的HR管理系统，包含用户认证、员工管理、审批流程等核心功能。

tech_stack:
  - React 18
  - Tailwind CSS 3
  - Node.js + Express 4
  - SQLite (sql.js)
  - JWT Authentication
  - Zustand State Management
  - XLSX (Excel处理)

architecture:
  type: layered
  layers:
    - presentation: frontend/src/
    - application: backend/src/
    - data: backend/db/

modules:
  - name: authentication
    description: 用户认证模块
    artifacts:
      - frontend/src/pages/Login.jsx
      - frontend/src/stores/authStore.js
      - frontend/src/utils/api.js
      - backend/src/controllers/authController.js
      - backend/src/routes/auth.js
      - backend/src/middleware/auth.js
      - backend/src/utils/jwt.js
  
  - name: user-management
    description: 用户管理模块
    artifacts:
      - frontend/src/pages/UserManagement.jsx
      - backend/src/controllers/userController.js
      - backend/src/routes/users.js
  
  - name: employee-management
    description: 员工管理模块
    artifacts:
      - frontend/src/pages/EmployeeManagement.jsx
      - backend/src/controllers/employeeController.js
      - backend/src/routes/employeeRoutes.js
  
  - name: department-management
    description: 部门管理模块
    artifacts:
      - frontend/src/pages/DepartmentManagement.jsx
      - backend/src/controllers/departmentController.js
      - backend/src/routes/departments.js
  
  - name: data-dictionary
    description: 数据字典模块
    artifacts:
      - frontend/src/pages/DataDictManagement.jsx
      - backend/src/controllers/dataDictController.js
      - backend/src/routes/dataDicts.js
  
  - name: profile
    description: 个人中心模块
    artifacts:
      - frontend/src/pages/Profile.jsx
  
  - name: approval-flow
    description: 审批流程模块
    artifacts:
      - backend/src/db/init.js (approvals table)
      - backend/src/controllers/employeeController.js (submitResign)

features:
  - name: login-security
    description: 登录安全功能
    requirements:
      - 支持用户名密码登录
      - 密码错误5次锁定账号30分钟
      - 支持"记住我"功能（7天有效期）
      - JWT token有效期2小时
      - 密码显示/隐藏切换
  
  - name: user-management
    description: 用户管理功能
    requirements:
      - 用户列表分页显示
      - 姓名模糊搜索
      - 部门下拉筛选
      - 状态多选筛选（启用/停用/锁定）
      - 新增/编辑用户表单
      - 用户状态切换（启用/停用）
      - 删除确认对话框
  
  - name: employee-management
    description: 员工管理功能
    requirements:
      - 员工列表显示：工号、姓名、性别、部门、岗位、级别、直属上级、手机、入职时间、状态
      - 姓名模糊搜索
      - 部门下拉筛选
      - 状态多选筛选
      - 新增员工（工号自动生成或手动输入）
      - 编辑员工信息
      - 查看员工详情（包含审批历史）
      - 离职处理：管理员/人事直接操作，普通员工提交审批
      - 批量导入（支持Excel/CSV）
      - 导出Excel（支持勾选导出）
      - 下载导入模板
  
  - name: department-management
    description: 部门管理功能
    requirements:
      - 部门列表展示
      - 新增/编辑部门
      - 删除部门（确认对话框）
      - 部门层级管理
  
  - name: data-dictionary
    description: 数据字典功能
    requirements:
      - 级别管理（初级/中级/高级/专家）
      - 岗位管理（开发/测试/项目经理/人事专员）
      - 新增/编辑/删除字典项
  
  - name: profile
    description: 个人中心功能
    requirements:
      - 显示基本信息（用户名、姓名、角色、手机、邮箱）
      - 修改个人信息（手机、邮箱）
      - 数据自动同步
  
  - name: approval-flow
    description: 审批流程功能
    requirements:
      - 离职申请提交
      - 审批人自动设置（直属上级 + 人事经理）
      - 审批历史记录

database:
  tables:
    - name: users
      fields:
        - id: INTEGER PRIMARY KEY AUTOINCREMENT
        - username: TEXT UNIQUE NOT NULL
        - password: TEXT NOT NULL
        - name: TEXT NOT NULL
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
        - created_at: DATETIME
        - updated_at: DATETIME
    
    - name: departments
      fields:
        - id: INTEGER PRIMARY KEY AUTOINCREMENT
        - name: TEXT UNIQUE NOT NULL
        - parent_id: INTEGER
        - sort_order: INTEGER
        - created_at: DATETIME
    
    - name: data_dicts
      fields:
        - id: INTEGER PRIMARY KEY AUTOINCREMENT
        - type: TEXT NOT NULL
        - value: TEXT NOT NULL
        - label: TEXT NOT NULL
        - sort_order: INTEGER
        - created_at: DATETIME
    
    - name: approvals
      fields:
        - id: INTEGER PRIMARY KEY AUTOINCREMENT
        - type: TEXT (resign)
        - applicant_id: INTEGER
        - applicant_name: TEXT
        - department_id: INTEGER
        - manager_id: INTEGER
        - hr_id: INTEGER
        - status: TEXT (pending/approved/rejected)
        - reason: TEXT
        - manager_comment: TEXT
        - hr_comment: TEXT
        - created_at: DATETIME
        - updated_at: DATETIME
    
    - name: refresh_tokens
      fields:
        - id: INTEGER PRIMARY KEY AUTOINCREMENT
        - user_id: INTEGER
        - token: TEXT UNIQUE
        - expires_at: DATETIME
        - created_at: DATETIME

api_endpoints:
  - name: auth
    base_path: /api/auth
    endpoints:
      - POST /login - 用户登录
      - POST /refresh - 刷新token
      - POST /logout - 退出登录
  
  - name: users
    base_path: /api/users
    endpoints:
      - GET / - 获取用户列表
      - GET /:id - 获取用户详情
      - POST / - 新增用户
      - PUT /:id - 更新用户
      - DELETE /:id - 删除用户
  
  - name: employees
    base_path: /api/employees
    endpoints:
      - GET / - 获取员工列表
      - GET /:id - 获取员工详情
      - POST / - 新增员工
      - PUT /:id - 更新员工
      - DELETE /:id - 删除员工（管理员/人事）
      - POST /:id/resign - 提交离职申请
      - POST /import - 批量导入
      - GET /export - 导出员工
      - GET /managers/list - 获取领导列表
  
  - name: departments
    base_path: /api/departments
    endpoints:
      - GET / - 获取部门列表
      - GET /:id - 获取部门详情
      - POST / - 新增部门
      - PUT /:id - 更新部门
      - DELETE /:id - 删除部门
  
  - name: data-dicts
    base_path: /api/data-dicts
    endpoints:
      - GET / - 获取所有字典
      - GET /:type - 获取指定类型字典
      - POST / - 新增字典项
      - PUT /:id - 更新字典项
      - DELETE /:id - 删除字典项

permissions:
  - role: admin
    access:
      - user-management: full
      - employee-management: full
      - department-management: full
      - data-dictionary: full
      - profile: full
  
  - role: hr
    access:
      - user-management: full
      - employee-management: full
      - department-management: read
      - data-dictionary: read
      - profile: full
  
  - role: dept_leader
    access:
      - employee-management: read
      - profile: full
  
  - role: employee
    access:
      - employee-management: self-only
      - profile: full

conventions:
  - code_style: Standard JavaScript/React conventions
  - commit_messages: Conventional commits
  - api_errors: Return JSON with { error: "message" }
  - success_responses: Return JSON with { data: ... } for lists, or direct data for single items
  - authentication: JWT token in Authorization header as Bearer token

deployment:
  frontend:
    dev: npm run dev (http://localhost:3000)
    build: npm run build
  
  backend:
    dev: npm start (http://localhost:3001)
    database: SQLite file at backend/db/hr-system.db
