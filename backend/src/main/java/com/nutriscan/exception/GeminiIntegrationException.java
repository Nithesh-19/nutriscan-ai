package com.nutriscan.exception;

import org.springframework.http.HttpStatus;

public class GeminiIntegrationException extends ApiException {
    public GeminiIntegrationException(HttpStatus status, String code, String message) {
        super(status, code, message);
    }

    public GeminiIntegrationException(HttpStatus status, String code, String message, Throwable cause) {
        super(status, code, message, cause);
    }
}
