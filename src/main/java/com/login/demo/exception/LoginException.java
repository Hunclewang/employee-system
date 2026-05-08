package com.login.demo.exception;

public class LoginException extends RuntimeException {
    private int statusCode;

    public LoginException(String message, int statusCode) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}