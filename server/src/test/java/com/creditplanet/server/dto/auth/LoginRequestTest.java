package com.creditplanet.server.dto.auth;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import jakarta.validation.Validation;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.AfterAll;

class LoginRequestTest {
  private static final jakarta.validation.ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
  private static final String EMAIL = "iris@example.org";
  private static final String INPUT = "x".repeat(20);

  @AfterAll static void close() { factory.close(); }

  private void check(String email, String input, String... fields) {
    var dto = new LoginRequest();
    dto.setEmail(email);
    dto.setPassword(input);

    var errors = factory.getValidator().validate(dto);

    assertEquals(Set.of(fields), errors.stream()
        .map(e -> e.getPropertyPath().toString()).collect(Collectors.toSet()));
  }

  @Test void valid() { check(EMAIL, INPUT); }
  @Test void nullEmail() { check(null, INPUT, "email"); }
  @Test void emptyEmail() { check("", INPUT, "email"); }
  @Test void blankEmail() { check("  ", INPUT, "email"); }
  @Test void badEmail() { check("invalid", INPUT, "email"); }
  @Test void nullPassword() { check(EMAIL, null, "password"); }
  @Test void emptyPassword() { check(EMAIL, "", "password"); }
  @Test void blankPassword() { check(EMAIL, "  ", "password"); }
  @Test void maximum() { check(EMAIL, "x".repeat(128)); }
  @Test void overMaximum() { check(EMAIL, "x".repeat(129), "password"); }
  @Test void shortAllowed() { check(EMAIL, "x"); }
}
