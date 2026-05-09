# login-api Specification

## Purpose
TBD - created by archiving change add-login. Update Purpose after archive.
## Requirements
### Requirement: 用户登录接口
系统 SHALL 提供手机号+密码登录接口，验证用户身份并返回 JWT token。

#### Scenario: 正确的手机号和密码
- **WHEN** 用户提交正确的手机号 `13800138000` 和密码 `abc123`
- **THEN** 系统返回 HTTP 200，响应体中包含 `token` 和 `userId`

#### Scenario: 错误的密码
- **WHEN** 用户提交正确的手机号和错误的密码
- **THEN** 系统返回 HTTP 401，错误计数增加 1，消息为“账号或密码错误”

#### Scenario: 连续错误 5 次后锁定
- **WHEN** 同一手机号连续错误密码达到 5 次
- **THEN** 第 6 次请求返回 HTTP 423，提示“账号已锁定，请15分钟后再试”

#### Scenario: 15 分钟后自动解锁
- **WHEN** 锁定时间超过 15 分钟
- **THEN** 用户可再次尝试登录，错误计数从 0 开始

### Requirement: 手机号格式校验
系统 SHALL 校验手机号为 11 位数字且以 1 开头。

#### Scenario: 手机号格式正确
- **WHEN** 手机号为 `13800138000`
- **THEN** 通过校验

#### Scenario: 手机号格式错误
- **WHEN** 手机号不是 11 位数字或不以 1 开头
- **THEN** 返回 HTTP 400，提示“手机号格式错误”

### Requirement: 密码格式校验
系统 SHALL 校验密码长度为 6-20 位，且不包含空格。

#### Scenario: 密码格式正确
- **WHEN** 密码为 `abc123`（6-20 位，无空格）
- **THEN** 通过校验

#### Scenario: 密码包含空格
- **WHEN** 密码中包含空格
- **THEN** 返回 HTTP 400，提示“密码不能包含空格”

