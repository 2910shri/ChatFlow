package com.ChatApp.realtimeChat.repository;

import com.ChatApp.realtimeChat.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository
        extends JpaRepository<ChatMessage, Long> {

    @Query("""
        SELECT m FROM ChatMessage m
        WHERE
        (m.senderUsername = :user1
        AND m.recipientUsername = :user2)
        OR
        (m.senderUsername = :user2
        AND m.recipientUsername = :user1)
        ORDER BY m.sentAt ASC, m.id ASC
        """)
    List<ChatMessage> findChatHistory(
            @Param("user1") String user1,
            @Param("user2") String user2
    );
}