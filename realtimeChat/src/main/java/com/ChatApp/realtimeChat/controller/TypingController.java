package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.dto.TypingRequest;
import com.ChatApp.realtimeChat.dto.TypingResponse;
import com.ChatApp.realtimeChat.repository.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;

@Controller
@RequiredArgsConstructor
public class TypingController {

    private final SimpMessagingTemplate messagingTemplate;

    private final UserRepository userRepository;

    @MessageMapping("/chat.typing")
    public void handleTyping(
            @Valid @Payload TypingRequest request,
            Principal principal) {

        String sender = principal.getName();

        String recipient =
                request.getRecipientUsername().trim();

        if (sender.equals(recipient) ||
                !userRepository.existsByUsername(recipient)) {

            return;
        }

        TypingResponse response = new TypingResponse(
                sender,
                request.isTyping()
        );

        messagingTemplate.convertAndSendToUser(
                recipient,
                "/queue/typing",
                response
        );
    }
}