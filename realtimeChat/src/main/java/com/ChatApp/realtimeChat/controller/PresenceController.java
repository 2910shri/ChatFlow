package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.service.PresenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class PresenceController {

    private final PresenceService presenceService;

    @GetMapping("/online")
    public Set<String> getOnlineUsers() {

        return presenceService.getOnlineUsers();
    }
}