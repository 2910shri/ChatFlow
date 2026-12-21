
package com.ChatApp.realtimeChat.exception;

import lombok.Getter;
import lombok.AllArgsConstructor;

import java.time.Instant;

@Getter
@AllArgsConstructor
public class WebSocketErrorResponse {

    private final int status;

    private final String message;

    private final Instant timestamp;
}
