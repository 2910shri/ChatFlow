package com.ChatApp.realtimeChat.security;

import com.ChatApp.realtimeChat.service.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class StompAuthChannelInterceptor
        implements ChannelInterceptor {

    private final JwtService jwtService;
    private final CustomUserDetailsService userDetailsService;

    @Override
    public Message<?> preSend(
            Message<?> message,
            MessageChannel channel) {

        StompHeaderAccessor accessor =
                MessageHeaderAccessor.getAccessor(
                        message, StompHeaderAccessor.class);

        if (accessor == null) {
            return message;
        }

        if (StompCommand.CONNECT.equals(accessor.getCommand())) {

            String header =
                    accessor.getFirstNativeHeader("Authorization");

            if (header == null || !header.startsWith("Bearer ")) {
                throw new AccessDeniedException("Missing JWT token");
            }

            String token = header.substring(7);

            try {
                String username = jwtService.extractUsername(token);

                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(username);

                if (!jwtService.validateToken(token, userDetails)) {
                    throw new AccessDeniedException("Invalid JWT token");
                }

                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities());

                accessor.setUser(authentication);

            } catch (RuntimeException e) {
                throw new AccessDeniedException("Authentication failed", e);
            }
        }

        if (StompCommand.SEND.equals(accessor.getCommand())) {

            if (accessor.getUser() == null) {

                throw new AccessDeniedException(
                        "Authentication required"
                );
            }

            String destination = accessor.getDestination();

            if (!"/app/chat.send".equals(destination)
                    && !"/app/chat.typing".equals(destination)) {

                throw new AccessDeniedException(
                        "Destination not allowed"
                );
            }
        }

        if (StompCommand.SUBSCRIBE.equals(accessor.getCommand())) {

            if (accessor.getUser() == null) {

                throw new AccessDeniedException(
                        "Authentication required"
                );
            }

            String destination = accessor.getDestination();

            if (!"/user/queue/messages".equals(destination)
                    && !"/topic/online-users".equals(destination)
                    && !"/user/queue/typing".equals(destination)
                    && !"/user/queue/errors".equals(destination)) {

                throw new AccessDeniedException(
                        "Subscription not allowed"
                );
            }
        }
        return message;
    }
}