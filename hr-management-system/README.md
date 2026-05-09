# HR管理系统

基于 React + Node.js + SQLite 构建的全栈HR管理系统。

## 技术栈

- **前端**: React 18 + Tailwind CSS 3 + Vite
- **后端**: Node.js + Express 4
- **数据库**: SQLite
- **认证**: JWT (2小时有效期，支持7天"记住我")
- **状态管理**: Zustand
- **Excel处理**: xlsx

## 功能模块

1. **用户认证**: 登录、登出、token刷新、密码锁定
2. **用户管理**: 用户CRUD、角色权限、状态管理
3. **员工管理**: 员工CRUD、离职申请、批量导入/导出
4. **部门管理**: 部门CRUD、层级管理
5. **数据字典**: 级别、岗位管理
6. **个人中心**: 基本信息查看与修改

## 项目结构

```
hr-management-system/
├── backend/              # 后端代码
│   ├── db/              # SQLite数据库文件
│   ├── src/
│   │   ├── controllers/ # 控制器
│   │   ├── routes/      # 路由
│   │   ├── middleware/  # 中间件
│   │   ├── db/          # 数据库初始化
│   │   └── utils/       # 工具函数
│   └── package.json
├── frontend/            # 前端代码
│   ├── src/
│   │   ├── pages/       # 页面组件
│   │   ├── components/  # 公共组件
│   │   ├── stores/      # Zustand状态管理
│   │   └── utils/       # 工具函数
│   └── package.json
└── openspec/            # OpenSpec规范文档
```

## 快速开始

### 安装依赖

```bash
# 安装后端依赖
cd backend
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 启动服务

```bash
# 启动后端服务 (端口: 3001)
cd backend
npm start

# 启动前端开发服务器 (端口: 3000)
cd frontend
npm run dev
```

### 默认账户

- 用户名: `admin`
- 密码: `123456`

## API 接口

| 模块 | 基础路径 | 描述 |
|------|----------|------|
| 认证 | `/api/auth` | 登录、刷新、登出 |
| 用户 | `/api/users` | 用户CRUD |
| 员工 | `/api/employees` | 员工CRUD、导入导出 |
| 部门 | `/api/departments` | 部门CRUD |
| 数据字典 | `/api/data-dicts` | 字典管理 |

## OpenSpec 规范

项目使用 OpenSpec 进行规范管理，相关文件位于 `openspec/` 目录：

- `config.yaml` - 项目配置和技术栈信息
- `specs/hr-management-system/spec.md` - 完整系统规范
- `changes/hr-system-v1.0-initial/` - 初始版本变更记录