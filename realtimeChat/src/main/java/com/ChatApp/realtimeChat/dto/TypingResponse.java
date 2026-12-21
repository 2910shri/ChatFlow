package com.ChatApp.realtimeChat.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class TypingResponse {

    private String senderUsername;

    private boolean typing;
}