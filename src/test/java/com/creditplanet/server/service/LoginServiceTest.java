package com.creditplanet.server.service;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import java.time.*;
import java.util.*;
import org.junit.jupiter.api.BeforeEach;
import org.mockito.ArgumentCaptor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import com.creditplanet.server.dto.auth.LoginRequest;
import com.creditplanet.server.model.*;
import com.creditplanet.server.repository.UserRepository;

class LoginServiceTest {
  private final UserRepository repo = mock(UserRepository.class);
  private final AuthenticationManager manager = mock(AuthenticationManager.class);
  private final PasswordEncoder encoder = mock(PasswordEncoder.class);
  private final AuthService service = new AuthService(repo, encoder, manager);
  private final LoginRequest request = new LoginRequest();
  private final Authentication auth = mock(Authentication.class);
  private final String email = "iris@example.org";
  private final String input = " A" + UUID.randomUUID() + " ";

  @BeforeEach void arrange() {
    request.setEmail("IRIS@example.org");
    request.setPassword(input);
    when(auth.getName()).thenReturn(email);
  }

  @Test void delegation() {
    when(manager.authenticate(any())).thenReturn(auth);

    var result = service.login(request);

    var token = ArgumentCaptor.forClass(Authentication.class);
    verify(manager).authenticate(token.capture());
    assertInstanceOf(UsernamePasswordAuthenticationToken.class, token.getValue());
    assertFalse(token.getValue().isAuthenticated());
    assertEquals("IRIS@example.org", token.getValue().getPrincipal());
    assertTrue(input.equals(token.getValue().getCredentials()));
    assertSame(auth, result);
    verifyNoInteractions(repo, encoder);
  }

  @Test void badCredentials() { propagate(new BadCredentialsException("test")); }
  @Test void internal() { propagate(new AuthenticationServiceException("test")); }

  private void propagate(RuntimeException failure) {
    when(manager.authenticate(any())).thenThrow(failure);
    assertSame(failure, assertThrows(failure.getClass(), () -> service.login(request)));
    verifyNoInteractions(repo, encoder);
  }

  @Test void profile() {
    var date = LocalDate.of(1990, 1, 2);
    var user = new User("1", "Ana", date, email, Gender.OTHER, "fixture", Instant.EPOCH);
    when(repo.findByEmail(email)).thenReturn(Optional.of(user));

    var response = service.getAuthenticatedUser(auth);

    verify(auth).getName();
    verify(repo).findByEmail(email);
    verifyNoMoreInteractions(repo);
    assertEquals("1", response.getUserId());
    assertEquals("Ana", response.getFullName());
    assertEquals(date, response.getBirthDate());
    assertEquals(email, response.getEmail());
    assertEquals(Gender.OTHER, response.getGender());
    assertEquals(Instant.EPOCH, response.getCreatedAt());
    assertTrue(Arrays.stream(response.getClass().getDeclaredFields())
        .noneMatch(f -> f.getName().startsWith("password")));
  }

  @Test void disappeared() {
    when(repo.findByEmail(email)).thenReturn(Optional.empty());
    assertThrows(UsernameNotFoundException.class, () -> service.getAuthenticatedUser(auth));
    verify(repo).findByEmail(email);
    verifyNoMoreInteractions(repo);
  }
}
