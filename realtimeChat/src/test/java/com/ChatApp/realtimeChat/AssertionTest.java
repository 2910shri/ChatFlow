
package com.ChatApp.realtimeChat;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class AssertionTest {

    @Test
    void testEquals() {
        assertEquals(30, 10 + 20);
    }

    @Test
    void testNotEquals() {
        assertNotEquals(40, 10 + 20);
    }

    @Test
    void testTrue() {
        assertTrue(25 >= 18);
    }

    @Test
    void testFalse() {
        assertFalse(15 >= 18);
    }

    @Test
    void testNull() {
        String username = null;
        assertNull(username);
    }

    @Test
    void testNotNull() {
        String username = "user1";
        assertNotNull(username);
    }

    @Test
    void testException() {
        assertThrows(ArithmeticException.class, () -> {
            int result = 10 / 0;
        });
    }
}
