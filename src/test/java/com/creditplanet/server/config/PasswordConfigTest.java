package com.creditplanet.server.config;

import static org.junit.jupiter.api.Assertions.*;

import java.util.UUID;
import org.junit.jupiter.api.Test;

class PasswordConfigTest {
  @Test
  void verifiesBothSaltedArgon2idHashes() {
    var encoder = new PasswordConfig().passwordEncoder();
    String input = UUID.randomUUID().toString();

    String first = encoder.encode(input);
    String second = encoder.encode(input);

    assertAll(
        () -> assertTrue(first.startsWith("$argon2id$")),
        () -> assertTrue(second.startsWith("$argon2id$")),
        () -> assertFalse(first.equals(second)),
        () -> assertTrue(encoder.matches(input, first)),
        () -> assertTrue(encoder.matches(input, second)),
        () -> assertFalse(encoder.matches(input + "!", first)));
  }
}
