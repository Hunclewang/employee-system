package com.login.demo.util;

public class PasswordValidator {
    public static boolean isValid(String password) {
        if (password == null) {
            return false;
        }
        if (password.length() < 6 || password.length() > 20) {
            return false;
        }
        if (password.contains(" ")) {
            return false;
        }
        return true;
    }
}