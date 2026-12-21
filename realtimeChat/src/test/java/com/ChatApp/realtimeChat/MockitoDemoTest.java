package com.ChatApp.realtimeChat;

import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class MockitoDemoTest {

    @Test
    void testMockList() {

        List<String> names = mock(List.class);

        when(names.get(0)).thenReturn("Shriharsh");

        String result = names.get(0);

        assertEquals("Shriharsh", result);

        verify(names).get(0);
    }
}