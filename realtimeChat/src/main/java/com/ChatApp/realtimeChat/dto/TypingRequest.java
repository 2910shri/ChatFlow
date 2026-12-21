package com.ChatApp.realtimeChat.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class TypingRequest {

    @NotBlank
    private String recipientUsername;

    private boolean typing;
}