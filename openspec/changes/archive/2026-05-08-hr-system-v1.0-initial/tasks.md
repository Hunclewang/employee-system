---
spec: hr-system-v1.0-initial
title: HR管理系统V1.0 - 任务清单
version: 1.0.0

## 已完成任务清单

### 模块A - 用户认证与安全

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| A1 | 登录页面 | 创建登录页面，支持用户名密码登录 | ✅ |
| A2 | 密码安全 | 密码错误5次锁定30分钟 | ✅ |
| A3 | 记住我功能 | 7天自动登录 | ✅ |
| A4 | JWT认证 | 2小时有效期token | ✅ |
| A5 | 密码显示切换 | 密码可见/隐藏 | ✅ |

### 模块B - 用户管理

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| B1 | 用户列表 | 分页显示用户列表 | ✅ |
| B2 | 用户搜索 | 姓名模糊搜索、部门筛选、状态筛选 | ✅ |
| B3 | 新增用户 | 用户表单，密码自动生成 | ✅ |
| B4 | 编辑用户 | 编辑用户信息 | ✅ |
| B5 | 状态切换 | 启用/停用用户 | ✅ |
| B6 | 删除确认 | 修复删除确认对话框bug | ✅ |

### 模块C - 员工管理

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| C1 | 员工列表 | 显示工号、姓名、性别、部门、岗位、级别、直属上级、手机、入职时间、状态 | ✅ |
| C2 | 搜索筛选 | 姓名模糊搜索、部门下拉、状态多选 | ✅ |
| C3 | 新增员工 | 工号自动生成或手动输入，校验姓名和部门必填 | ✅ |
| C4 | 编辑员工 | 弹窗回填数据 | ✅ |
| C5 | 查看详情 | 显示完整字段和审批历史 | ✅ |
| C6 | 离职处理 | 管理员/人事直接操作，普通员工提交审批 | ✅ |
| C7 | 批量导入 | 支持Excel/CSV，逐行校验 | ✅ |
| C8 | 导出Excel | 支持勾选导出 | ✅ |
| C9 | 模板下载 | 下载导入模板 | ✅ |

### 模块D - 部门管理

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| D1 | 部门列表 | 展示部门层级 | ✅ |
| D2 | 新增部门 | 创建部门表单 | ✅ |
| D3 | 编辑部门 | 修改部门信息 | ✅ |
| D4 | 删除部门 | 确认对话框 | ✅ |

### 模块E - 数据字典

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| E1 | 级别管理 | 初级/中级/高级/专家 | ✅ |
| E2 | 岗位管理 | 开发/测试/项目经理/人事专员 | ✅ |
| E3 | 字典CRUD | 新增/编辑/删除字典项 | ✅ |

### 模块F - 个人中心

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| F1 | 基本信息 | 显示用户名、姓名、角色、手机、邮箱 | ✅ |
| F2 | 修改信息 | 修改手机和邮箱 | ✅ |
| F3 | 数据同步 | 修改后自动同步到基本信息 | ✅ |

### 模块G - 审批流程

| 任务ID | 任务名称 | 描述 | 状态 |
|--------|----------|------|------|
| G1 | 离职申请 | 员工提交离职申请 | ✅ |
| G2 | 审批人设置 | 自动设置直属上级和人事经理 | ✅ |
| G3 | 审批历史 | 查看审批记录 | ✅ |

### Bug修复

| 任务ID | Bug描述 | 修复方案 | 状态 |
|--------|----------|----------|------|
| Bug1 | 删除确认对话框点击取消仍删除 | 创建自定义ConfirmDialog组件 | ✅ |
| Bug2 | 个人中心不显示手机邮箱 | 登录接口返回phone和email | ✅ |
| Bug3 | 用户列表不显示岗位级别 | 关联数据字典表查询 | ✅ |
| Bug4 | 用户状态切换后按钮显示错误 | 动态显示启用/停用按钮 | ✅ |
| Bug5 | 新增员工无法登录 | 修复SQL插入语句占位符 | ✅ |
| Bug6 | Excel导入不支持 | 添加xlsx库支持 | ✅ |
| Bug7 | 离职申请流程失败 | 修复POST请求路径 | ✅ |
| Bug8 | 普通员工看不到员工管理页面 | 开放菜单权限 | ✅ |

## 代码文件清单

### 前端文件

| 文件路径 | 描述 |
|----------|------|
| src/pages/Login.jsx | 登录页面 |
| src/pages/Dashboard.jsx | 仪表盘 |
| src/pages/UserManagement.jsx | 用户管理 |
| src/pages/EmployeeManagement.jsx | 员工管理 |
| src/pages/DepartmentManagement.jsx | 部门管理 |
| src/pages/DataDictManagement.jsx | 数据字典 |
| src/pages/Profile.jsx | 个人中心 |
| src/components/Layout.jsx | 布局组件 |
| src/components/ConfirmDialog.jsx | 确认对话框 |
| src/stores/authStore.js | 认证状态管理 |
| src/utils/api.js | API封装 |
| src/App.jsx | 主应用 |

### 后端文件

| 文件路径 | 描述 |
|----------|------|
| src/index.js | 入口文件 |
| src/db/init.js | 数据库初始化 |
| src/controllers/authController.js | 认证控制器 |
| src/controllers/userController.js | 用户控制器 |
| src/controllers/employeeController.js | 员工控制器 |
| src/controllers/departmentController.js | 部门控制器 |
| src/controllers/dataDictController.js | 字典控制器 |
| src/routes/auth.js | 认证路由 |
| src/routes/users.js | 用户路由 |
| src/routes/employeeRoutes.js | 员工路由 |
| src/routes/departments.js | 部门路由 |
| src/routes/dataDicts.js | 字典路由 |
| src/middleware/auth.js | 认证中间件 |
| src/utils/jwt.js | JWT工具 |

### 配置文件

| 文件路径 | 描述 |
|----------|------|
| package.json | 依赖配置 |
| vite.config.js | Vite配置 |
| tailwind.config.js | Tailwind配置 |
| postcss.config.js | PostCSS配置 |

## 测试验证清单

| 验证项 | 描述 | 状态 |
|--------|------|------|
| V1 | 管理员登录 | ✅ |
| V2 | 人事登录 | ✅ |
| V3 | 普通员工登录 | ✅ |
| V4 | 用户管理CRUD | ✅ |
| V5 | 员工管理CRUD | ✅ |
| V6 | 部门管理CRUD | ✅ |
| V7 | 数据字典CRUD | ✅ |
| V8 | 个人中心信息展示 | ✅ |
| V9 | 个人中心信息修改 | ✅ |
| V10 | 离职申请流程 | ✅ |
| V11 | Excel导入导出 | ✅ |
| V12 | 权限控制验证 | ✅ |
