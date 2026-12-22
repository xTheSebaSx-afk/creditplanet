package com.creditplanet.server.security;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import java.util.*;
import org.junit.jupiter.api.parallel.*;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import com.creditplanet.server.model.User;
import com.creditplanet.server.repository.UserRepository;

class CreditPlanetUserDetailsServiceTest {
  private final UserRepository repo = mock(UserRepository.class);
  private final CreditPlanetUserDetailsService service = new CreditPlanetUserDetailsService(repo);
  private final String email = "iris@example.org";

  @Test @ResourceLock(Resources.LOCALE)
  void normalizedIdentity() {
    var previous = Locale.getDefault();
    try {
      Locale.setDefault(Locale.forLanguageTag("tr-TR"));
      var user = new User("1", "Ana Ruiz", null, email, null, UUID.randomUUID().toString(), null);
      when(repo.findByEmail(email)).thenReturn(Optional.of(user));

      var details = service.loadUserByUsername("  IrIs@Example.ORG  ");

      verify(repo).findByEmail(email);
      assertEquals(email, details.getUsername());
      assertTrue(user.getPasswordHash().equals(details.getPassword()));
      assertEquals(List.of("ROLE_USER"), details.getAuthorities().stream().map(a -> a.getAuthority()).toList());
    } finally {
      Locale.setDefault(previous);
    }
  }

  @Test void missing() {
    when(repo.findByEmail(email)).thenReturn(Optional.empty());
    assertThrows(UsernameNotFoundException.class, () -> service.loadUserByUsername(email));
    verify(repo).findByEmail(email);
  }

  @Test void failure() {
    var error = new DataAccessResourceFailureException("test");
    when(repo.findByEmail(email)).thenThrow(error);
    assertSame(error, assertThrows(DataAccessResourceFailureException.class,
        () -> service.loadUserByUsername(email)));
  }
}
