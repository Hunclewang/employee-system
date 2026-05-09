# 任务清单

## 1. 基础框架搭建
- [x] 1.1 创建 Spring Boot Maven 项目结构（pom.xml，包含 web、redis、jwt 依赖）
- [x] 1.2 配置 application.yml（端口、Redis 连接参数、JWT 密钥）

## 2. 手机号和密码格式校验
- [x] 2.1 创建 `PhoneValidator` 工具类，校验 11 位数字且以 1 开头
- [x] 2.2 创建 `PasswordValidator` 工具类，校验长度 6-20 且无空格

## 3. 登录接口核心逻辑
- [x] 3.1 创建 `LoginController`，定义 POST `/api/login` 端点
- [x] 3.2 创建 `LoginService`，实现业务逻辑：
  - 校验手机号、密码格式
  - 从 Redis 获取失败次数，判断是否锁定
  - 验证用户凭据（硬编码或 Mock 一个用户 `13800138000` / `abc123`）
  - 成功则生成 JWT token 并返回
  - 失败则增加 Redis 计数，若达到 5 次则设置锁定标志（TTL 15分钟）

## 4. Redis 集成与失败计数
- [x] 4.1 配置 `RedisConfig` 和 `RedisTemplate`
- [x] 4.2 实现 `LoginAttemptService`，提供增加失败次数、获取失败次数、检查锁定的方法

## 5. JWT 生成
- [x] 5.1 添加 jjwt 依赖
- [x] 5.2 创建 `JwtUtil`，实现生成 token 和解析 token 的方法

## 6. 异常处理
- [x] 6.1 全局异常处理，返回统一的错误码和消息（手机号格式错误 → 400，密码格式错误 → 400，认证失败 → 401，锁定 → 423）

## 7. 单元测试
- [x] 7.1 测试手机号和密码格式校验（正常、非法格式）
- [x] 7.2 测试登录成功返回 token
- [x] 7.3 测试错误密码导致失败计数增加
- [x] 7.4 测试连续错误 5 次后返回 423
- [x] 7.5 测试锁定过期后自动解锁