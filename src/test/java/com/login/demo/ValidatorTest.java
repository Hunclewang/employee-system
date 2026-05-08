package com.login.demo;

import com.login.demo.util.PasswordValidator;
import com.login.demo.util.PhoneValidator;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

public class ValidatorTest {

    @Test
    public void testValidPhone() {
        assertTrue(PhoneValidator.isValid("13800138000"));
    }

    @Test
    public void testInvalidPhoneLength() {
        assertFalse(PhoneValidator.isValid("1380013800"));
        assertFalse(PhoneValidator.isValid("138001380000"));
    }

    @Test
    public void testInvalidPhoneStartWith1() {
        assertFalse(PhoneValidator.isValid("23800138000"));
    }

    @Test
    public void testNullPhone() {
        assertFalse(PhoneValidator.isValid(null));
    }

    @Test
    public void testValidPassword() {
        assertTrue(PasswordValidator.isValid("abc123"));
        assertTrue(PasswordValidator.isValid("password1234567890"));
    }

    @Test
    public void testInvalidPasswordLength() {
        assertFalse(PasswordValidator.isValid("abc12"));
        assertFalse(PasswordValidator.isValid("password1234567890123"));
    }

    @Test
    public void testPasswordWithSpace() {
        assertFalse(PasswordValidator.isValid("abc 123"));
    }

    @Test
    public void testNullPassword() {
        assertFalse(PasswordValidator.isValid(null));
    }
}