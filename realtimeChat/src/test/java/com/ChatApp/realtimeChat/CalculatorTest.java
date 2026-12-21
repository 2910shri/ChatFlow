
package com.ChatApp.realtimeChat;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CalculatorTest {

    @Test
    void testAddition() {

        int a = 10;
        int b = 20;

        int result = a + b;

        assertEquals(30, result);
    }
    @Test
    void testSub()
    {
        int c=20;
        int d=10;

        int ans=c-d;
        assertEquals(10,ans);
    }
}
