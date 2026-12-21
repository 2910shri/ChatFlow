package com.ChatApp.realtimeChat;

import org.junit.jupiter.api.*;

import static org.junit.jupiter.api.Assertions.*;

class LifeCycleTest {

    int a;
    int b;

    @BeforeAll
    static void start() {
        System.out.println("Testing started");
    }

    @BeforeEach
    void setup() {
        a = 20;
        b = 10;

        System.out.println("Before each test");
    }

    @Test
    void testAddition() {
        assertEquals(30, a + b);

        System.out.println("Addition test");
    }

    @Test
    void testSubtraction() {
        assertEquals(10, a - b);

        System.out.println("Subtraction test");
    }

    @AfterEach
    void cleanup() {
        System.out.println("After each test");
    }

    @AfterAll
    static void finish() {
        System.out.println("Testing completed");
    }
}