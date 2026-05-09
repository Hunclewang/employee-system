---
spec: login-ui
title: 登录页面前端行为规格
author: 前端开发
created_at: 2026-05-08
version: 1.0.0

---

## 一、组件概述

**组件名称**：Login

**所属页面**：登录页

**功能描述**：提供用户登录入口，包含用户名密码输入、记住我选项、密码显示切换等功能

---

## 二、状态定义

| 状态名 | 类型 | 初始值 | 描述 |
|--------|------|--------|------|
| username | string | '' | 用户名输入值 |
| password | string | '' | 密码输入值 |
| rememberMe | boolean | false | 是否记住我 |
| showPassword | boolean | false | 是否显示密码 |
| error | string | '' | 错误提示信息 |
| loading | boolean | false | 登录请求中 |

---

## 三、交互流程

### 3.1 页面加载
1. 页面初始化时，检查localStorage中是否有保存的用户名（rememberMe场景）
2. 如果有，自动填充username字段

### 3.2 登录流程
```mermaid
flowchart TD
    A[用户输入用户名密码] --> B[点击登录按钮]
    B --> C{表单验证}
    C -->|验证失败| D[显示错误提示]
    C -->|验证通过| E[设置loading=true]
    E --> F[调用登录API]
    F --> G{API响应}
    G -->|成功| H[保存token和用户信息到localStorage]
    H --> I[跳转到dashboard]
    G -->|失败| J[显示错误信息]
    J --> K[设置loading=false]
```

### 3.3 密码显示切换
- **When**：用户点击密码图标
- **Then**：切换showPassword状态
- **Then**：密码输入框type在'password'和'text'之间切换

### 3.4 记住我勾选
- **When**：用户勾选/取消勾选复选框
- **Then**：切换rememberMe状态

---

## 四、业务规则 (When/Then)

| When | Then |
|------|------|
| 用户未输入用户名或密码，点击登录 | 表单验证失败，显示"请输入用户名/密码"提示 |
| 用户输入正确的用户名密码，点击登录 | 调用API成功，保存token，跳转到首页 |
| 用户输入错误密码（<5次） | 显示"用户名或密码错误，剩余N次尝试机会" |
| 用户输入错误密码（>=5次） | 显示"密码错误次数过多，账户已锁定30分钟" |
| 用户登录成功且rememberMe=true | refreshToken保存到localStorage |
| 用户登录成功且rememberMe=false | 不保存refreshToken |
| 用户勾选rememberMe | 下次登录自动填充用户名 |
| 登录请求过程中 | 按钮显示"登录中..."并禁用 |
| API返回401错误 | 显示相应的错误提示信息 |
| API返回500错误 | 显示"登录失败，请稍后重试" |

---

## 五、UI元素规格

### 5.1 表单字段

| 字段 | 类型 | 验证规则 | 样式 |
|------|------|----------|------|
| username | text input | 必填，最大长度50 | 标准输入框样式 |
| password | password/text input | 必填，最小长度6 | 带图标的输入框 |

### 5.2 按钮

| 按钮 | 状态 | 样式 |
|------|------|------|
| 登录 | 默认 | 蓝色背景，白色文字 |
| 登录 | loading | 半透明，显示加载动画 |
| 登录 | disabled | 灰色，不可点击 |

### 5.3 错误提示

| 场景 | 样式 | 位置 |
|------|------|------|
| 表单验证错误 | 红色背景，白色文字 | 表单顶部 |
| API错误 | 红色背景，白色文字 | 表单顶部 |

---

## 六、路由规则

| 场景 | 路由行为 |
|------|----------|
| 已登录用户访问/login | 自动重定向到/dashboard |
| 未登录用户访问其他页面 | 重定向到/login |

---

## 七、依赖组件

| 组件 | 来源 | 用途 |
|------|------|------|
| useAuthStore | ../stores/authStore.js | 管理登录状态 |
| api | ../utils/api.js | 调用后端API |
| useNavigate | react-router-dom | 页面跳转 |