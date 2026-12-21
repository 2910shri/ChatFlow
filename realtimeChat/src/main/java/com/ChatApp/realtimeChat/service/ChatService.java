
package com.ChatApp.realtimeChat.service;

import com.ChatApp.realtimeChat.dto.SendMessageRequest;
import com.ChatApp.realtimeChat.entity.ChatMessage;
import com.ChatApp.realtimeChat.repository.ChatMessageRepository;
import com.ChatApp.realtimeChat.repository.UserRepository;
import com.ChatApp.realtimeChat.exception.ResourceNotFoundException;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatMessageRepository;

    private final UserRepository userRepository;

    public ChatMessage saveMessage(
            String sender,
            SendMessageRequest request) {

        String recipient = request.getRecipientUsername();

        if (recipient == null || recipient.isBlank()) {
            throw new IllegalArgumentException(
                    "Recipient is required"
            );
        }

        recipient = recipient.trim();

        if (!userRepository.existsByUsername(recipient)) {

            throw new ResourceNotFoundException(
                    "Recipient not found"
            );
        }

        ChatMessage message = new ChatMessage();

        message.setSenderUsername(sender);

        message.setRecipientUsername(recipient);

        message.setContent(request.getContent());

        message.setSentAt(Instant.now());

        return chatMessageRepository.save(message);
    }

    public List<ChatMessage> getChatHistory(
            String currentUser,
            String otherUser) {

        return chatMessageRepository.findChatHistory(
                currentUser,
                otherUser
        );
    }
}
