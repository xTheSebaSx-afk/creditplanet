package com.creditplanet.server.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.UUID;

import org.junit.jupiter.api.*;
import org.junit.jupiter.api.parallel.ResourceLock;
import org.junit.jupiter.api.parallel.Resources;
import org.mockito.ArgumentCaptor;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.creditplanet.server.dto.auth.RegisterRequest;
import com.creditplanet.server.exception.EmailAlreadyRegisteredException;
import com.creditplanet.server.model.Gender;
import com.creditplanet.server.model.User;
import com.creditplanet.server.repository.UserRepository;

class AuthServiceTest {
  private final UserRepository repo = mock(UserRepository.class);
  private final PasswordEncoder encoder = mock(PasswordEncoder.class);
  private final AuthService service = new AuthService(repo, encoder,
      mock(org.springframework.security.authentication.AuthenticationManager.class));
  private final RegisterRequest input = new RegisterRequest();
  private final String raw = "  " + UUID.randomUUID() + " ";
  private final LocalDate birth = LocalDate.of(1995, 2, 3);

  @BeforeEach
  void arrange() {
    input.setFullName("  Ana Ruiz  ");
    input.setEmail("IRIS@EXAMPLE.ORG");
    input.setBirthDate(birth);
    input.setGender(Gender.OTHER);
    input.setPassword(raw);
  }

  @Test
  @ResourceLock(Resources.LOCALE)
  void registersUnderTurkishLocale() {
    Locale previous = Locale.getDefault();
    try {
      Locale.setDefault(Locale.forLanguageTag("tr-TR"));
      when(encoder.encode(any())).thenReturn("encoded");
      when(repo.insert(any(User.class))).thenAnswer(call -> {
        User u = call.getArgument(0);
        return new User("generated", u.getFullName(), u.getBirthDate(), u.getEmail(),
            u.getGender(), u.getPasswordHash(), u.getCreatedAt());
      });

      Instant start = Instant.now();
      var response = service.register(input);
      Instant end = Instant.now();

      verify(repo).existsByEmail("iris@example.org");
      var secret = ArgumentCaptor.forClass(CharSequence.class);
      verify(encoder).encode(secret.capture());
      assertTrue(raw.contentEquals(secret.getValue()));
      var captured = ArgumentCaptor.forClass(User.class);
      verify(repo).insert(captured.capture());
      User user = captured.getValue();
      assertNull(user.getUserId());
      assertTrue("encoded".equals(user.getPasswordHash()));
      assertFalse(user.getCreatedAt().isBefore(start));
      assertFalse(user.getCreatedAt().isAfter(end));
      assertEquals("Ana Ruiz", user.getFullName());
      assertEquals("iris@example.org", user.getEmail());
      assertEquals(birth, user.getBirthDate());
      assertEquals(Gender.OTHER, user.getGender());
      assertEquals("generated", response.getUserId());
      assertEquals("Ana Ruiz", response.getFullName());
      assertEquals("iris@example.org", response.getEmail());
      assertEquals(birth, response.getBirthDate());
      assertEquals(Gender.OTHER, response.getGender());
      assertEquals(user.getCreatedAt(), response.getCreatedAt());
    } finally {
      Locale.setDefault(previous);
    }
  }

  @Test void existingEmail() {
    when(repo.existsByEmail("iris@example.org")).thenReturn(true);

    assertThrows(EmailAlreadyRegisteredException.class, () -> service.register(input));

    verify(repo).existsByEmail("iris@example.org");
    verifyNoMoreInteractions(repo);
    verifyNoInteractions(encoder);
  }

  @Test void concurrentDuplicate() {
    when(encoder.encode(any())).thenReturn("encoded");
    when(repo.insert(any(User.class))).thenThrow(new DuplicateKeyException("duplicate"));

    assertThrows(EmailAlreadyRegisteredException.class, () -> service.register(input));

    verify(repo).insert(any(User.class));
  }
}
