package com.login.demo.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Service
public class LoginAttemptService {
    private static final String KEY_PREFIX = "login:fail:";
    private static final int MAX_ATTEMPTS = 5;
    private static final int LOCK_TIME_DURATION = 15;

    @Autowired
    private RedisTemplate<String, Object> redisTemplate;

    public void incrementAttempts(String phone) {
        String key = KEY_PREFIX + phone;
        Integer attempts = (Integer) redisTemplate.opsForValue().get(key);
        if (attempts == null) {
            redisTemplate.opsForValue().set(key, 1, LOCK_TIME_DURATION, TimeUnit.MINUTES);
        } else {
            redisTemplate.opsForValue().set(key, attempts + 1, LOCK_TIME_DURATION, TimeUnit.MINUTES);
        }
    }

    public int getAttempts(String phone) {
        String key = KEY_PREFIX + phone;
        Integer attempts = (Integer) redisTemplate.opsForValue().get(key);
        return attempts != null ? attempts : 0;
    }

    public boolean isLocked(String phone) {
        return getAttempts(phone) >= MAX_ATTEMPTS;
    }

    public void resetAttempts(String phone) {
        String key = KEY_PREFIX + phone;
        redisTemplate.delete(key);
    }
}