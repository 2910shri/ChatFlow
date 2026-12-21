
package com.ChatApp.realtimeChat.exception;

import lombok.extern.slf4j.Slf4j;

import org.springframework.messaging.handler.annotation.MessageExceptionHandler;
import org.springframework.messaging.handler.annotation.support.MethodArgumentNotValidException;
import org.springframework.messaging.simp.annotation.SendToUser;
import org.springframework.web.bind.annotation.ControllerAdvice;

import java.time.Instant;

@Slf4j
@ControllerAdvice
public class WebSocketExceptionHandler {

    // Recipient not found

    @MessageExceptionHandler(ResourceNotFoundException.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public WebSocketErrorResponse handleNotFound(
            ResourceNotFoundException ex) {

        return new WebSocketErrorResponse(
                404,
                ex.getMessage(),
                Instant.now()
        );
    }

    // Invalid message

    @MessageExceptionHandler(IllegalArgumentException.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public WebSocketErrorResponse handleInvalidArgument(
            IllegalArgumentException ex) {

        return new WebSocketErrorResponse(
                400,
                "Invalid chat request",
                Instant.now()
        );
    }

    // Validation errors

    @MessageExceptionHandler(MethodArgumentNotValidException.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public WebSocketErrorResponse handleValidation(
            MethodArgumentNotValidException ex) {

        return new WebSocketErrorResponse(
                400,
                "Message validation failed",
                Instant.now()
        );
    }

    // Unexpected exceptions

    @MessageExceptionHandler(Exception.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public WebSocketErrorResponse handleGeneralException(
            Exception ex) {

        log.error("WebSocket messaging error", ex);

        return new WebSocketErrorResponse(
                500,
                "Unable to process your message",
                Instant.now()
        );
    }
}
