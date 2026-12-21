package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.entity.ChatMessage;
import com.ChatApp.realtimeChat.service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/user/chat")
@RequiredArgsConstructor
public class ChatHistoryController {

    private final ChatService chatService;

    @GetMapping("/history/{username}")
    public List<ChatMessage> getChatHistory(
            @PathVariable("username") String username,
            Principal principal) {

        return chatService.getChatHistory(
                principal.getName(),
                username
        );
    }
}