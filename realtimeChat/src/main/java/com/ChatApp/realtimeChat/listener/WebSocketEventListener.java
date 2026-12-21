package com.ChatApp.realtimeChat.listener;

import com.ChatApp.realtimeChat.service.PresenceService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.messaging.SessionConnectedEvent;
import org.springframework.web.socket.messaging.SessionDisconnectEvent;

import java.security.Principal;

@Component
@RequiredArgsConstructor
public class WebSocketEventListener {

    private final PresenceService presenceService;

    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    public synchronized void handleConnect(
            SessionConnectedEvent event) {

        StompHeaderAccessor accessor =
                StompHeaderAccessor.wrap(event.getMessage());

        Principal user = event.getUser();

        String sessionId = accessor.getSessionId();

        if (user != null && sessionId != null) {

            presenceService.addSession(
                    sessionId,
                    user.getName()
            );

            broadcastOnlineUsers();
        }
    }

    @EventListener
    public synchronized void handleDisconnect(
            SessionDisconnectEvent event) {

        presenceService.removeSession(
                event.getSessionId()
        );

        broadcastOnlineUsers();
    }

    private void broadcastOnlineUsers() {

        messagingTemplate.convertAndSend(
                "/topic/online-users",
                presenceService.getOnlineUsers()
        );
    }
}