package com.ChatApp.realtimeChat.dto;

import lombok.Getter;
import lombok.Setter;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Getter
@Setter
public class SendMessageRequest {

    @NotBlank
    private String recipientUsername;

    @NotBlank
    @Size(max = 2000)
    private String content;
}