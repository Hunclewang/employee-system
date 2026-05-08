package com.login.demo;

import com.login.demo.exception.LoginException;
import com.login.demo.service.LoginAttemptService;
import com.login.demo.service.LoginService;
import com.login.demo.util.JwtUtil;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

public class LoginServiceTest {

    @Mock
    private LoginAttemptService loginAttemptService;

    @Mock
    private JwtUtil jwtUtil;

    @InjectMocks
    private LoginService loginService;

    @BeforeEach
    public void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    public void testLoginSuccess() {
        // 模拟 JWT token 生成
        when(jwtUtil.generateToken(10001L)).thenReturn("test-token");
        // 模拟登录尝试服务
        when(loginAttemptService.isLocked("13800138000")).thenReturn(false);

        String token = loginService.login("13800138000", "abc123");

        assertEquals("test-token", token);
        verify(loginAttemptService, times(1)).resetAttempts("13800138000");
    }

    @Test
    public void testInvalidPhoneFormat() {
        LoginException exception = assertThrows(LoginException.class, () -> {
            loginService.login("123456789", "abc123");
        });
        assertEquals("手机号格式错误", exception.getMessage());
        assertEquals(400, exception.getStatusCode());
    }

    @Test
    public void testInvalidPasswordFormat() {
        LoginException exception = assertThrows(LoginException.class, () -> {
            loginService.login("13800138000", "abc 123");
        });
        assertEquals("密码不能包含空格", exception.getMessage());
        assertEquals(400, exception.getStatusCode());
    }

    @Test
    public void testInvalidPassword() {
        when(loginAttemptService.isLocked("13800138000")).thenReturn(false);

        LoginException exception = assertThrows(LoginException.class, () -> {
            loginService.login("13800138000", "wrong-password");
        });
        assertEquals("账号或密码错误", exception.getMessage());
        assertEquals(401, exception.getStatusCode());
        verify(loginAttemptService, times(1)).incrementAttempts("13800138000");
    }

    @Test
    public void testAccountLocked() {
        when(loginAttemptService.isLocked("13800138000")).thenReturn(true);

        LoginException exception = assertThrows(LoginException.class, () -> {
            loginService.login("13800138000", "abc123");
        });
        assertEquals("账号已锁定，请15分钟后再试", exception.getMessage());
        assertEquals(423, exception.getStatusCode());
    }

    @Test
    public void testGetUserId() {
        Long userId = loginService.getUserId();
        assertEquals(10001L, userId);
    }
}