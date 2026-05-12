# HR管理系统 - 仪表盘API规范

## 一、模块概述

本模块提供仪表盘数据统计功能，包括：
- D1. 仪表盘页：展示关键指标卡片（在职人数、离职人数、本月新入职）
- D2. 图表数据：部门人数分布、岗位级别分布、入职/离职趋势

## 二、业务规则

### 2.1 访问权限
- 仪表盘仅对管理员(admin)和人事(hr)角色可见
- 普通员工和部门领导无访问权限

### 2.2 数据统计规则
- **在职人数**：状态为active的员工数量
- **离职人数**：状态为resigned的员工数量
- **本月新入职**：入职日期在当前月份的员工数量
- **部门人数分布**：按部门统计在职员工数量
- **岗位级别分布**：按岗位和级别统计在职员工数量
- **近12个月入职/离职趋势**：统计过去12个月每月的入职和离职人数

## 三、数据库设计

### 3.1 涉及表
- users：员工信息表
- departments：部门信息表

### 3.2 统计字段
| 字段名 | 类型 | 说明 |
|--------|------|------|
| active_count | INTEGER | 在职人数 |
| resigned_count | INTEGER | 离职人数 |
| new_hire_count | INTEGER | 本月新入职人数 |
| department_name | TEXT | 部门名称 |
| department_count | INTEGER | 部门人数 |
| position | TEXT | 岗位代码 |
| position_label | TEXT | 岗位名称 |
| level | TEXT | 级别代码 |
| level_label | TEXT | 级别名称 |
| count | INTEGER | 统计数量 |
| month | TEXT | 月份 |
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

| 错误码 | 描述 |
|--------|------|
| 401 | 未认证，需要登录 |
| 403 | 权限不足，无法访问仪表盘 |
| 500 | 服务器内部错误 |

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
  - 右侧上方：岗位级别分布（饼图）
  - 右侧下方：入职/离职趋势（折线图）

### 6.2 图表组件

**部门人数分布（柱状图）**:
- X轴：部门名称
- Y轴：人数
- 颜色：蓝色系渐变

**岗位级别分布（饼图）**:
- 内圈：岗位分布
- 外圈：级别分布
- 图例：右侧显示

**入职/离职趋势（折线图）**:
- X轴：月份（近12个月）
- Y轴：人数
- 两条线：入职（绿色）、离职（红色）

### 6.3 权限控制

- 非admin/hr角色访问/dashboard时，重定向至首页或显示403页面
- 导航栏仅对admin/hr角色显示仪表盘菜单