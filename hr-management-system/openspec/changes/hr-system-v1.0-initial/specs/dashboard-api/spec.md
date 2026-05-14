---
spec: dashboard-api
title: 仪表盘API规格
version: 1.0.2
author: 后端开发
created_at: 2026-05-10
updated_at: 2026-05-14
status: completed

---

# HR管理系统 - 仪表盘API规范

## 一、模块概述

本模块提供仪表盘数据统计功能，包括：
- D1. 仪表盘页：展示关键指标卡片（在职人数、离职人数、本月新入职）
- D2. 图表数据：部门人数分布、岗位级别分布、入职/离职趋势

## 二、业务规则

### 2.1 访问权限
- 仪表盘仅对管理员(admin)和人事(hr)角色可见
- 普通员工和部门领导无访问权限，访问将被重定向

### 2.2 数据统计规则
| 统计项 | 计算规则 | 数据来源 |
|--------|----------|----------|
| 在职人数 | 状态为active的员工数量 | users.status = 'active' |
| 离职人数 | 状态为resigned的员工数量 | users.status = 'resigned' |
| 本月新入职 | 入职日期在当前月份的员工数量 | users.hire_date LIKE '当前月份%' |
| 部门人数分布 | 按部门统计在职员工数量 | JOIN departments ON users.department_id = departments.id |
| 岗位分布 | 按岗位统计在职员工数量 | users.position |
| 级别分布 | 按级别统计在职员工数量 | users.level |
| 入职趋势 | 统计每月入职人数 | users.hire_date |
| 离职趋势 | 统计每月离职审批通过人数 | approvals.status = 'approved' AND approvals.created_at |

## 三、数据库设计

### 3.1 涉及表
| 表名 | 说明 |
|------|------|
| users | 员工信息表 |
| departments | 部门信息表 |
| approvals | 审批记录表 |

### 3.2 统计字段
| 字段名 | 类型 | 说明 |
|--------|------|------|
| active_count | INTEGER | 在职人数 |
| resigned_count | INTEGER | 离职人数 |
| new_hire_count | INTEGER | 本月新入职人数 |
| department_name | TEXT | 部门名称 |
| count | INTEGER | 统计数量 |
| position | TEXT | 岗位代码 |
| position_label | TEXT | 岗位名称 |
| level | TEXT | 级别代码 |
| level_label | TEXT | 级别名称 |
| month | TEXT | 月份（格式：YYYY-MM） |
| hire_count | INTEGER | 入职人数 |
| resign_count | INTEGER | 离职人数 |

## 四、API接口

### 4.1 获取仪表盘统计数据

**路径**: `GET /api/dashboard/stats`

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "data": {
    "active_count": 15,
    "resigned_count": 3,
    "new_hire_count": 2
  },
  "message": "获取成功"
}
```

**业务规则**:
- 仅admin和hr角色可访问
- active_count: 统计status='active'的员工数
- resigned_count: 统计status='resigned'的员工数
- new_hire_count: 统计hire_date在当前月份的员工数

### 4.2 获取部门人数分布

**路径**: `GET /api/dashboard/department-distribution`

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "data": [
    { "department_name": "技术部", "count": 8 },
    { "department_name": "人事部", "count": 3 },
    { "department_name": "财务部", "count": 2 },
    { "department_name": "总公司", "count": 2 }
  ],
  "message": "获取成功"
}
```

**业务规则**:
- 仅admin和hr角色可访问
- 统计各部门在职员工数量
- 按部门ID排序

### 4.3 获取岗位级别分布

**路径**: `GET /api/dashboard/position-level-distribution`

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "data": {
    "positions": [
      { "position": "dev", "label": "开发", "count": 6 },
      { "position": "test", "label": "测试", "count": 3 },
      { "position": "pm", "label": "项目经理", "count": 2 },
      { "position": "hr", "label": "人事专员", "count": 2 }
    ],
    "levels": [
      { "level": "l1", "label": "初级", "count": 5 },
      { "level": "l2", "label": "中级", "count": 4 },
      { "level": "l3", "label": "高级", "count": 3 },
      { "level": "l4", "label": "专家", "count": 1 }
    ]
  },
  "message": "获取成功"
}
```

**业务规则**:
- 仅admin和hr角色可访问
- positions: 按岗位统计在职员工数量
- levels: 按级别统计在职员工数量

### 4.4 获取入职离职趋势

**路径**: `GET /api/dashboard/hire-resign-trend`

**请求头**:
```
Authorization: Bearer <token>
```

**响应**:
```json
{
  "data": [
    { "month": "2024-01", "hire_count": 3, "resign_count": 1 },
    { "month": "2024-02", "hire_count": 2, "resign_count": 0 },
    { "month": "2024-03", "hire_count": 4, "resign_count": 2 },
    { "month": "2024-04", "hire_count": 1, "resign_count": 0 },
    { "month": "2024-05", "hire_count": 2, "resign_count": 1 },
    { "month": "2024-06", "hire_count": 3, "resign_count": 0 },
    { "month": "2024-07", "hire_count": 1, "resign_count": 1 },
    { "month": "2024-08", "hire_count": 2, "resign_count": 0 },
    { "month": "2024-09", "hire_count": 3, "resign_count": 2 },
    { "month": "2024-10", "hire_count": 1, "resign_count": 0 },
    { "month": "2024-11", "hire_count": 2, "resign_count": 1 },
    { "month": "2024-12", "hire_count": 2, "resign_count": 0 }
  ],
  "message": "获取成功"
}
```

**业务规则**:
- 仅admin和hr角色可访问
- 统计过去12个月每月的入职和离职人数
- hire_count: 当月入职人数（hire_date在当月）
- resign_count: 当月离职人数（审批通过日期在当月）

## 五、错误码

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 401 | 未认证，需要登录 | 未提供token或token无效 |
| 403 | 权限不足，无法访问仪表盘 | 当前用户角色不是admin或hr |
| 500 | 服务器内部错误 | 数据库查询失败 |

## 六、前端页面规范

### 6.1 仪表盘页面

**页面路径**: `/dashboard`

**布局**:
- 顶部：页面标题"数据仪表盘"
- 主体：三卡片横向排列
  - 卡片1：在职人数（绿色背景）
  - 卡片2：离职人数（红色背景）
  - 卡片3：本月新入职（蓝色背景）
- 下方：三个图表区域
  - 左侧：部门人数分布（柱状图）
  - 右侧上方：岗位分布（饼图）
  - 右侧下方：入职/离职趋势（折线图）

### 6.2 图表组件

**部门人数分布（柱状图）**:
- X轴：部门名称（标签旋转30度避免重叠）
- Y轴：人数（自动刻度）
- 颜色：蓝紫渐变（#667eea → #764ba2）
- 数据标签：柱状图顶部显示"X人"
- 容器高度：h-80（约320px）

**岗位分布（饼图）**:
- 类型：环形饼图（radius: 40%-70%）
- 数据标签：显示"{b}: {c}人"
- 图例：底部水平居中，字体12px
- 颜色：使用预设调色板（#5470c6, #91cc75, #fac858, #ee6666, #73c0de, #3ba272）
- 容器高度：h-44（约176px）

**入职/离职趋势（折线图）**:
- X轴：月份（近12个月，不显示标签旋转）
- Y轴：人数（显示刻度标签和分割线，虚线样式）
- 两条线：
  - 入职：绿色（#52c41a），线宽3，区域填充渐变
  - 离职：红色（#ff4d4f），线宽3，区域填充渐变
- 图例：底部水平居中
- 容器高度：h-44（约176px）

**图表美化要求**:
- 所有图表容器使用白色背景、圆角12px、阴影
- 柱状图和折线图的Y轴必须显示刻度标签和分割线
- 饼图图例水平居中于底部，避免垂直排列占用右侧空间
- 图表间间距：gap-6（24px）

### 6.3 权限控制

- 非admin/hr角色访问/dashboard时，重定向至首页或显示403页面
- 导航栏仅对admin/hr角色显示仪表盘菜单
- 路由层面使用ProtectedRoute进行权限校验

## 七、技术实现

### 7.1 前端技术栈
- React 18
- ECharts（图表库）
- TailwindCSS（样式）

### 7.2 后端技术栈
- Node.js + Express
- SQLite（数据库）
- JWT（认证）

### 7.3 性能优化
- API接口使用Promise.all并行请求
- 图表数据按需加载
- 响应数据缓存（可选）
