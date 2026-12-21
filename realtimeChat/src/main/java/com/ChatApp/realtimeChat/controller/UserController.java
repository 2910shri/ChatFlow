package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.dto.UserResponse;
import com.ChatApp.realtimeChat.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public String currentUser(Principal principal) {

        return "Welcome " + principal.getName();
    }

    @GetMapping("/all")
    public List<UserResponse> getAllUsers(
            Principal principal) {

        return userService.getAllUsers(
                principal.getName());
    }
}