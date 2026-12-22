package com.creditplanet.server.controller;

import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.Instant;
import java.time.LocalDate;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.ResultActions;

import com.creditplanet.server.dto.user.UserResponse;
import com.creditplanet.server.exception.EmailAlreadyRegisteredException;
import com.creditplanet.server.model.Gender;

class AuthControllerTest extends RegistrationMvcSupport {
  @Test void postmanFlow() throws Exception {
    when(service.register(any())).thenReturn(new UserResponse("42", "Ana Ruiz",
        LocalDate.of(1995, 2, 3), "ana@example.org", Gender.OTHER, Instant.EPOCH));

    mvc.perform(registration(BODY, false))
        .andExpect(status().isCreated())
        .andExpect(jsonPath("$.password").doesNotHaveJsonPath())
        .andExpect(jsonPath("$.passwordHash").doesNotHaveJsonPath())
        .andExpect(content().json("""
            {"userId":"42","fullName":"Ana Ruiz","email":"ana@example.org",
             "birthDate":"1995-02-03","gender":"OTHER","createdAt":"1970-01-01T00:00:00Z"}
            """, JsonCompareMode.STRICT));
    verify(service).register(any());
  }

  private ResultActions problem(String body, int expected, String code) throws Exception {
    return mvc.perform(registration(body, false))
        .andExpect(status().is(expected))
        .andExpect(jsonPath("$.status").value(expected))
        .andExpect(jsonPath("$.code").value(code))
        .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("x".repeat(20)))));
  }

  @Test void validationError() throws Exception {
    String body = BODY.replace("ana@example.org", "invalid");
    problem(body, 400, "VALIDATION_ERROR").andExpect(jsonPath("$.errors.email[0]").isNotEmpty());
    verifyNoInteractions(service);
  }

  @ParameterizedTest
  @ValueSource(strings = {"syntax", "date", "gender"})
  void unreadable(String kind) throws Exception {
    String body = switch (kind) {
      case "date" -> BODY.replace("1995-02-03", "not-a-date");
      case "gender" -> BODY.replace("OTHER", "UNKNOWN");
      default -> "{";
    };
    problem(body, 400, "INVALID_REQUEST_BODY");
    verifyNoInteractions(service);
  }

  @Test void conflict() throws Exception {
    when(service.register(any())).thenThrow(new EmailAlreadyRegisteredException("internal-marker"));
    problem(BODY, 409, "REGISTRATION_CONFLICT")
        .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("internal-marker"))));
    verify(service).register(any());
  }
}
