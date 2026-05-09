## Why
系统需要用户登录后才能访问受保护的页面。目前没有任何认证机制，无法区分用户身份，存在安全风险。

## What Changes
- 新增登录接口 `POST /api/login`
- 入参：`phone` (11位手机号), `password` (6-20位)
- 出参：成功返回 `{ token: "jwt-token", userId: 123 }`，失败返回 `{ code: 401, msg: "账号或密码错误" }`
- 安全约束：连续输错5次，账号锁定15分钟

## Impact
- 新增 Controller、Service、JWT 工具类
- 新增用户表 `user`（暂用 mock 数据）
- 需要 Redis 存储失败计数