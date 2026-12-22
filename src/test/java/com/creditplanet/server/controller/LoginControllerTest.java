package com.creditplanet.server.controller;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import org.junit.jupiter.api.AfterEach;
import org.springframework.mock.web.*;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.*;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.session.*;
import org.springframework.security.web.context.SecurityContextRepository;
import com.creditplanet.server.dto.auth.LoginRequest;
import com.creditplanet.server.dto.user.UserResponse;
import com.creditplanet.server.service.AuthService;

class LoginControllerTest {
  private final AuthService service = mock(AuthService.class);
  private final SecurityContextRepository repo = mock(SecurityContextRepository.class);
  private final SessionAuthenticationStrategy strategy = mock(SessionAuthenticationStrategy.class);
  private final AuthController controller = new AuthController(service, repo, strategy);
  private final LoginRequest dto = new LoginRequest();
  private final MockHttpServletRequest request = new MockHttpServletRequest();
  private final MockHttpServletResponse response = new MockHttpServletResponse();
  private final Authentication auth = mock(Authentication.class);

  @AfterEach void clear() { SecurityContextHolder.clearContext(); }

  @Test void orderedLogin() {
    var initial = SecurityContextHolder.getContext();
    var profile = mock(UserResponse.class);
    when(service.login(dto)).thenReturn(auth);
    when(service.getAuthenticatedUser(auth)).thenReturn(profile);
    doAnswer(call -> {
      assertSame(initial, SecurityContextHolder.getContext());
      assertNull(initial.getAuthentication());
      return null;
    }).when(strategy).onAuthentication(auth, request, response);
    doAnswer(call -> {
      var current = SecurityContextHolder.getContext();
      assertNotSame(initial, current);
      assertSame(current, call.getArgument(0));
      assertSame(auth, current.getAuthentication());
      return null;
    }).when(repo).saveContext(any(), same(request), same(response));

    var result = controller.login(dto, request, response);

    var order = inOrder(service, strategy, repo);
    order.verify(service).login(dto);
    order.verify(service).getAuthenticatedUser(auth);
    order.verify(strategy).onAuthentication(auth, request, response);
    order.verify(repo).saveContext(SecurityContextHolder.getContext(), request, response);
    assertEquals(200, result.getStatusCode().value());
    assertSame(profile, result.getBody());
  }

  @Test void rejected() {
    when(service.login(dto)).thenThrow(new BadCredentialsException("test"));
    assertThrows(BadCredentialsException.class, () -> controller.login(dto, request, response));
    verifyNoInteractions(strategy, repo);
    assertNull(SecurityContextHolder.getContext().getAuthentication());
  }

  @Test void missingProfile() {
    when(service.login(dto)).thenReturn(auth);
    when(service.getAuthenticatedUser(auth)).thenThrow(new UsernameNotFoundException("test"));
    assertThrows(UsernameNotFoundException.class, () -> controller.login(dto, request, response));
    verifyNoInteractions(strategy, repo);
    assertNull(SecurityContextHolder.getContext().getAuthentication());
  }

  @Test void failedStrategy() {
    when(service.login(dto)).thenReturn(auth);
    when(service.getAuthenticatedUser(auth)).thenReturn(mock(UserResponse.class));
    doThrow(new SessionAuthenticationException("test")).when(strategy).onAuthentication(auth, request, response);
    assertThrows(SessionAuthenticationException.class, () -> controller.login(dto, request, response));
    verifyNoInteractions(repo);
    assertNull(SecurityContextHolder.getContext().getAuthentication());
  }
}
