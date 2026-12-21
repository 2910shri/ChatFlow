package com.ChatApp.realtimeChat.controller;

import com.ChatApp.realtimeChat.dto.RegisterRequest;
import com.ChatApp.realtimeChat.dto.LoginRequest;
import com.ChatApp.realtimeChat.dto.AuthResponse;

import com.ChatApp.realtimeChat.service.UserService;
import com.ChatApp.realtimeChat.service.AuthService;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final UserService userService;
    private final AuthService authService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public String register(
            @Valid @RequestBody RegisterRequest request) {

        return userService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(
            @Valid @RequestBody LoginRequest request) {

        return authService.login(request);
    }
}