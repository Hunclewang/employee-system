---
spec: approvals-api
title: 审批流程API规格
version: 1.0.2
author: 后端开发
created_at: 2026-05-09
updated_at: 2026-05-14
status: completed

---

## 一、模块概述

审批流程模块负责处理员工离职申请的审批流程，包括发起申请、待办列表、审批处理、我的申请和审批历史等功能。

## 二、审批规则

### 2.1 离职审批规则

| 审批级别 | 审批人 | 来源 |
|----------|--------|------|
| 一级审批 | 直属上级 | 员工表 manager_id 字段 |
| 二级审批 | 人事角色任一成员 | users表 role='hr' |

### 2.2 流程规则

- **串行审批**：一级审批通过后，流程流转至二级审批（状态变为 manager_approved）
- **驳回终止**：任一环节驳回，流程终止，员工状态恢复为"在职"
- **全部通过**：两级审批均通过，员工状态变为"离职"
- **管理员特权**：管理员可以直接通过或驳回任何审批申请

### 2.3 状态流转

```
待审批(pending) → 一级已通过(manager_approved) → 已通过(approved)
      ↓
   已拒绝(rejected)
```

## 三、数据库设计

### 3.1 approvals表结构

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | INTEGER | 主键 |
| type | TEXT | 审批类型 (resign) |
| applicant_id | INTEGER | 申请人ID |
| applicant_name | TEXT | 申请人姓名 |
| department_id | INTEGER | 部门ID |
| manager_id | INTEGER | 直属上级ID |
| hr_id | INTEGER | 人事ID |
| status | TEXT | 状态 (pending/manager_approved/approved/rejected) |
| reason | TEXT | 申请原因 |
| manager_comment | TEXT | 直属上级意见 |
| hr_comment | TEXT | 人事意见 |
| created_at | DATETIME | 创建时间 |
| updated_at | DATETIME | 更新时间 |

### 3.2 用户状态映射

| 用户状态 | 说明 |
|----------|------|
| active | 在职 |
| inactive | 停用 |
| pending_resign | 待离职 |
| resigned | 离职 |

## 四、API接口

### 4.1 发起离职申请

**路径**: `POST /api/employees/:id/resign`

**请求体**:
```json
{
  "reason": "string (离职原因，可选)"
}
```

**响应**:
```json
{
  "message": "string"
}
```

**业务规则**:
- 员工状态变为"待离职" (pending_resign)
- 创建审批记录，状态为"待审批" (pending)
- 自动获取直属上级和人事作为审批人
- 已处于待离职状态的员工无法重复提交申请

### 4.2 获取待办列表

**路径**: `GET /api/employees/approvals/pending`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| type | string | 否 | 审批类型筛选 |

**响应**:
```json
{
  "data": [
    {
      "id": "number",
      "type": "string",
      "applicant_id": "number",
      "applicant_name": "string",
      "department_id": "number",
      "department_name": "string",
      "manager_id": "number",
      "manager_name": "string",
      "hr_id": "number",
      "hr_name": "string",
      "status": "string",
      "reason": "string",
      "created_at": "datetime",
      "applicant_phone": "string",
      "applicant_email": "string"
    }
  ]
}
```

**权限规则**:
- admin: 查看所有待审批（pending + manager_approved）
- hr: 查看分配给自己的待审批（manager_approved 状态）
- dept_leader: 查看本部门员工的待审批（pending 状态）

### 4.3 审批处理

**路径**: `POST /api/employees/approvals/:id/action`

**请求体**:
```json
{
  "action": "string (approve/reject)",
  "comment": "string (审批意见，可选)"
}
```

**响应**:
```json
{
  "message": "string"
}
```

**业务规则**:

| 角色 | 当前状态 | 通过操作 | 驳回操作 |
|------|----------|----------|----------|
| admin | 任意 | 直接通过，员工状态变为离职 | 直接驳回，员工状态恢复为在职 |
| hr | manager_approved | 二级通过，员工状态变为离职 | 驳回，员工状态恢复为在职 |
| hr | pending | 无权操作 | 无权操作 |
| dept_leader | pending | 一级通过，状态变为manager_approved | 驳回，员工状态恢复为在职 |
| dept_leader | manager_approved | 无权操作 | 无权操作 |

### 4.4 获取我的申请

**路径**: `GET /api/employees/approvals/my`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| type | string | 否 | 审批类型筛选 |
| status | string | 否 | 状态筛选 |

**响应**:
```json
{
  "data": [
    {
      "id": "number",
      "type": "string",
      "applicant_id": "number",
      "applicant_name": "string",
      "department_id": "number",
      "department_name": "string",
      "status": "string",
      "status_label": "string",
      "reason": "string",
      "manager_comment": "string",
      "hr_comment": "string",
      "created_at": "datetime",
      "updated_at": "datetime"
    }
  ]
}
```

**权限规则**:
- 所有登录用户可以查看自己发起的申请

### 4.5 获取审批详情

**路径**: `GET /api/employees/approvals/:id`

**响应**:
```json
{
  "data": {
    "id": "number",
    "type": "string",
    "applicant_id": "number",
    "applicant_name": "string",
    "department_id": "number",
    "department_name": "string",
    "manager_id": "number",
    "manager_name": "string",
    "hr_id": "number",
    "hr_name": "string",
    "status": "string",
    "status_label": "string",
    "reason": "string",
    "manager_comment": "string",
    "hr_comment": "string",
    "created_at": "datetime",
    "updated_at": "datetime",
    "applicant_phone": "string",
    "applicant_email": "string",
    "applicant_position": "string",
    "applicant_level": "string"
  }
}
```

**权限规则**:
- admin: 查看所有审批详情
- hr: 查看所有审批详情
- dept_leader: 查看自己负责的审批详情
- employee: 查看自己发起的审批详情

### 4.6 获取审批历史

**路径**: `GET /api/employees/approvals/history`

**请求参数**:
| 参数名 | 类型 | 必填 | 说明 |
|--------|------|------|------|
| applicant_name | string | 否 | 申请人姓名筛选 |
| status | string | 否 | 状态筛选 |
| start_date | string | 否 | 开始日期 |
| end_date | string | 否 | 结束日期 |

**响应**:
```json
{
  "data": [
    {
      "id": "number",
      "type": "string",
      "applicant_id": "number",
      "applicant_name": "string",
      "department_id": "number",
      "department_name": "string",
      "status": "string",
      "status_label": "string",
      "reason": "string",
      "manager_comment": "string",
      "hr_comment": "string",
      "created_at": "datetime",
      "updated_at": "datetime"
    }
  ],
  "total": "number"
}
```

**权限规则**:
- admin: 查看所有审批历史
- hr: 查看所有审批历史

## 五、状态标签映射

| 状态值 | 中文标签 | 说明 |
|--------|----------|------|
| pending | 待审批 | 等待一级审批 |
| manager_approved | 一级已通过 | 一级审批通过，等待二级审批 |
| approved | 已通过 | 审批全部通过 |
| rejected | 已拒绝 | 审批被驳回 |

## 六、错误码

| HTTP状态码 | 错误信息 | 说明 |
|------------|----------|------|
| 400 | 无效的操作类型 | action参数不是approve或reject |
| 400 | 该申请已处理 | 审批状态不是pending或manager_approved |
| 400 | 该员工已有待处理的离职申请 | 员工状态已为pending_resign |
| 400 | 该员工已离职 | 员工状态已为resigned |
| 403 | 权限不足 | 当前用户没有权限操作 |
| 403 | 您不是该申请的审批人 | 当前用户不是指定的审批人 |
| 404 | 审批记录不存在 | 审批ID不存在 |
| 404 | 员工不存在 | 员工ID不存在 |

## 七、路由顺序说明

**重要**: API路由定义必须按照以下顺序，以避免动态路由 `/approvals/:id` 捕获静态路由：

1. `/approvals/pending` - 获取待办列表
2. `/approvals/my` - 获取我的申请
3. `/approvals/history` - 获取审批历史
4. `/approvals/:id` - 获取审批详情
5. `/approvals/:id/action` - 审批处理
