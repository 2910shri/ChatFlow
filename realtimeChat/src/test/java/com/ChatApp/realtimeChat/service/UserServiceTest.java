package com.ChatApp.realtimeChat.service;

import com.ChatApp.realtimeChat.dto.RegisterRequest;
import com.ChatApp.realtimeChat.entity.User;
import com.ChatApp.realtimeChat.repository.UserRepository;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.InjectMocks;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.crypto.password.PasswordEncoder;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void testRegisterSuccess() {

        RegisterRequest request = new RegisterRequest();

        request.setUsername("testuser");
        request.setEmail("test@gmail.com");
        request.setPassword("Test@123");

        when(userRepository.existsByUsername("testuser"))
                .thenReturn(false);

        when(userRepository.existsByEmail("test@gmail.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Test@123"))
                .thenReturn("encodedPassword");

        String result = userService.register(request);

        assertEquals("User registered successfully", result);

        verify(userRepository).save(any(User.class));

        verify(passwordEncoder).encode("Test@123");
    }
}