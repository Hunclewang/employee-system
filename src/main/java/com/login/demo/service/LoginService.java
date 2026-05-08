package com.login.demo.service;

import com.login.demo.exception.LoginException;
import com.login.demo.util.JwtUtil;
import com.login.demo.util.PasswordValidator;
import com.login.demo.util.PhoneValidator;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class LoginService {
    private static final String MOCK_PHONE = "13800138000";
    private static final String MOCK_PASSWORD = "abc123";
    private static final Long MOCK_USER_ID = 10001L;

    @Autowired
    private LoginAttemptService loginAttemptService;

    @Autowired
    private JwtUtil jwtUtil;

    public String login(String phone, String password) {
        // 校验手机号格式
        if (!PhoneValidator.isValid(phone)) {
            throw new LoginException("手机号格式错误", 400);
        }

        // 校验密码格式
        if (!PasswordValidator.isValid(password)) {
            throw new LoginException("密码不能包含空格", 400);
        }

        // 检查账号是否被锁定
        if (loginAttemptService.isLocked(phone)) {
            throw new LoginException("账号已锁定，请15分钟后再试", 423);
        }

        // 验证用户凭据
        if (!MOCK_PHONE.equals(phone) || !MOCK_PASSWORD.equals(password)) {
            // 增加失败次数
            loginAttemptService.incrementAttempts(phone);
            throw new LoginException("账号或密码错误", 401);
        }

        // 登录成功，重置失败次数
        loginAttemptService.resetAttempts(phone);

        // 生成 JWT token
        return jwtUtil.generateToken(MOCK_USER_ID);
    }

    public Long getUserId() {
        return MOCK_USER_ID;
    }
}