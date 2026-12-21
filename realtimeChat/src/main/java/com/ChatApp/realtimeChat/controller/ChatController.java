package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.dto.SendMessageRequest;
import com.ChatApp.realtimeChat.entity.ChatMessage;
import com.ChatApp.realtimeChat.service.ChatService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SimpMessagingTemplate messagingTemplate;

    @MessageMapping("/chat.send")
    public void sendMessage(
            @Valid @Payload SendMessageRequest request,
            Principal principal) {

        String sender = principal.getName();

        ChatMessage message =
                chatService.saveMessage(sender, request);

        messagingTemplate.convertAndSendToUser(
                message.getRecipientUsername(),
                "/queue/messages",
                message
        );

        if (!sender.equals(message.getRecipientUsername())) {

            messagingTemplate.convertAndSendToUser(
                    sender,
                    "/queue/messages",
                    message
            );
        }
    }
}