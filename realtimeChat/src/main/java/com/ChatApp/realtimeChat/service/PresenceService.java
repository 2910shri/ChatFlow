package com.ChatApp.realtimeChat.service;

import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

@Service
public class PresenceService {

    private final Map<String, String> sessions =
            new HashMap<>();

    public synchronized void addSession(
            String sessionId,
            String username) {

        sessions.put(sessionId, username);
    }

    public synchronized void removeSession(
            String sessionId) {

        sessions.remove(sessionId);
    }

    public synchronized Set<String> getOnlineUsers() {

        return new HashSet<>(sessions.values());
    }
}