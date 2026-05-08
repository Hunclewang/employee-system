package com.login.demo.util;

public class PhoneValidator {
    private static final String PHONE_REGEX = "^1\\d{10}$";

    public static boolean isValid(String phone) {
        if (phone == null) {
            return false;
        }
        return phone.matches(PHONE_REGEX);
    }
}