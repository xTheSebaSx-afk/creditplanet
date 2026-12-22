package com.creditplanet.server.dto.auth;

import static org.junit.jupiter.api.Assertions.*;

import java.time.LocalDate;
import java.util.Set;
import java.util.stream.Collectors;

import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.*;

import com.creditplanet.server.model.Gender;
import jakarta.validation.*;

class RegisterRequestTest {
  private static final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
  private final Validator validator = factory.getValidator();
  private final RegisterRequest request = new RegisterRequest();
  private final LocalDate today = LocalDate.now(factory.getClockProvider().getClock());

  @BeforeEach
  void validInput() {
    request.setFullName("Ana Ruiz");
    request.setEmail("ana@example.org");
    request.setBirthDate(today.minusYears(20));
    request.setGender(Gender.OTHER);
    request.setPassword("x".repeat(20));
  }

  @AfterAll
  static void closeFactory() {
    factory.close();
  }

  private void expectFields(String... fields) {
    var violations = validator.validate(request);
    var actual = violations.stream().map(v -> v.getPropertyPath().toString()).collect(Collectors.toSet());
    assertEquals(Set.of(fields), actual);
  }

  @Test void validRequest() { expectFields(); }

  @Test void optionalGender() {
    request.setGender(null);
    expectFields();
  }

  @ParameterizedTest
  @NullAndEmptySource
  @ValueSource(strings = "   ")
  void invalidName(String value) {
    request.setFullName(value);
    expectFields("fullName");
  }

  @ParameterizedTest
  @NullAndEmptySource
  @ValueSource(strings = "invalid")
  void invalidEmail(String value) {
    request.setEmail(value);
    expectFields("email");
  }

  @Test void missingBirthDate() {
    request.setBirthDate(null);
    expectFields("birthDate");
  }

  @ParameterizedTest
  @ValueSource(ints = {0, 1})
  void nonPastDate(int days) {
    request.setBirthDate(today.plusDays(days));
    expectFields("birthDate");
  }

  @Test void yesterday() {
    request.setBirthDate(today.minusDays(1));
    expectFields();
  }

  @ParameterizedTest(name = "[{index}]")
  @NullAndEmptySource
  @ValueSource(strings = "                ")
  void blankPassword(String value) {
    request.setPassword(value);
    expectFields("password");
  }

  @ParameterizedTest
  @ValueSource(ints = {14, 129})
  void outsidePolicy(int length) {
    request.setPassword("x".repeat(length));
    expectFields("password");
  }

  @ParameterizedTest
  @ValueSource(ints = {15, 16, 127, 128})
  void withinPolicy(int length) {
    request.setPassword("x".repeat(length));
    expectFields();
  }
}
