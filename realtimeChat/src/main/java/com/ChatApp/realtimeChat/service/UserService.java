package com.ChatApp.realtimeChat.service;

import com.ChatApp.realtimeChat.dto.RegisterRequest;
import com.ChatApp.realtimeChat.dto.UserResponse;
import com.ChatApp.realtimeChat.entity.User;
import com.ChatApp.realtimeChat.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    // Register new user
    public String register(RegisterRequest request) {

        if (userRepository.existsByUsername(
                request.getUsername())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Username already exists");
        }

        if (userRepository.existsByEmail(
                request.getEmail())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Email already exists");
        }

        User user = new User();

        user.setUsername(request.getUsername());

        user.setEmail(request.getEmail());

        user.setPassword(
                passwordEncoder.encode(request.getPassword()));

        user.setRole("USER");

        userRepository.save(user);

        return "User registered successfully";
    }

    // Get all users except logged-in user
    public List<UserResponse> getAllUsers(String currentUser) {

        return userRepository
                .findByUsernameNotOrderByUsernameAsc(currentUser)
                .stream()
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getUsername()))
                .toList();
    }
}