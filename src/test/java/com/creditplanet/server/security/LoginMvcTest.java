package com.creditplanet.server.security;

import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;
import static org.mockito.Mockito.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.*;
import java.util.*;
import jakarta.servlet.http.*;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.*;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.*;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.config.annotation.*;
import tools.jackson.databind.json.JsonMapper;
import com.creditplanet.server.config.*;
import com.creditplanet.server.controller.AuthController;
import com.creditplanet.server.exception.GlobalExceptionHandler;
import com.creditplanet.server.model.*;
import com.creditplanet.server.repository.UserRepository;
import com.creditplanet.server.service.AuthService;

@SpringJUnitWebConfig(LoginMvcTest.Web.class)
class LoginMvcTest {
  @Configuration
  @EnableWebMvc
  @EnableWebSecurity
  @Import({SecurityConfig.class, CorsConfig.class, PasswordConfig.class, CreditPlanetUserDetailsService.class,
      AuthService.class, AuthController.class, GlobalExceptionHandler.class})
  static class Web implements WebMvcConfigurer {
    @Override public void addInterceptors(InterceptorRegistry registry) {
      registry.addInterceptor(new HandlerInterceptor() {
        @Override public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
          var auth = SecurityContextHolder.getContext().getAuthentication();
          if (auth != null) request.setAttribute("observedIdentity", auth.getName());
          return true;
        }
      });
    }
  }

  @MockitoBean UserRepository repo;
  @Autowired AuthenticationManager manager;
  @Autowired DaoAuthenticationProvider provider;
  @Autowired PasswordEncoder encoder;
  private MockMvc mvc;
  private static final String LOGIN = "/api/auth/login";
  private static final String CSRF = "/api/auth/csrf";
  private static final String EMAIL = "iris@example.org";
  private static final String OTHER = "ana@example.org";
  private static final String KEY = HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY;
  private final JsonMapper mapper = JsonMapper.builder().build();
  private final String input = UUID.randomUUID().toString();
  private User user;

  @BeforeEach void setup(@Autowired WebApplicationContext context) {
    mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
    user = new User("1", "Iris", LocalDate.of(1990, 1, 2), EMAIL, Gender.OTHER,
        encoder.encode(input), Instant.EPOCH);
    when(repo.findByEmail(EMAIL)).thenReturn(Optional.of(user));
  }

  private static void checkAuth(Authentication auth, String email) {
    assertTrue(auth.isAuthenticated());
    assertEquals(email, auth.getName());
    // The DAO provider adds the password factor to the application's role.
    assertEquals(Set.of("ROLE_USER", "FACTOR_PASSWORD"), auth.getAuthorities().stream()
        .map(a -> a.getAuthority()).collect(java.util.stream.Collectors.toSet()));
    assertTrue(auth.getCredentials() == null);
    assertTrue(((UserDetails) auth.getPrincipal()).getPassword() == null);
  }

  private Authentication authenticate(String email, String value) {
    return manager.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(email, value));
  }

  @Test void realProvider() {
    assertTrue(((ProviderManager) manager).getProviders().contains(provider));
    assertTrue(user.getPasswordHash().startsWith("$argon2id$"));
    checkAuth(authenticate(" IRIS@Example.org ", input), EMAIL);
    verify(repo).findByEmail(EMAIL);
    verifyNoMoreInteractions(repo);
  }

  @Test void wrongSecret() {
    assertThrows(BadCredentialsException.class, () -> authenticate(EMAIL, input + "!"));
  }

  @Test void unknownUser() {
    assertThrows(BadCredentialsException.class, () -> authenticate(OTHER, input));
  }

  private record Ticket(MockHttpSession session, String header, String value) {}

  private Ticket ticket(MockHttpSession session) throws Exception {
    var result = mvc.perform(get(CSRF).session(session)).andExpect(status().isOk()).andReturn();
    var json = mapper.readTree(result.getResponse().getContentAsByteArray());
    String value = json.get("token").asString();
    assertFalse(value.isBlank());
    return new Ticket(session, json.get("headerName").asString(), value);
  }

  private Ticket ticket() throws Exception { return ticket(new MockHttpSession()); }

  private String body(String email, String secret) {
    var data = new HashMap<String, String>();
    data.put("email", email);
    data.put("password", secret);
    return mapper.writeValueAsString(data);
  }

  private ResultActions submit(Ticket t, String body) throws Exception {
    return mvc.perform(post(LOGIN).session(t.session()).with(request -> {
      // Model a returning client presenting the identifier from the previous response.
      request.setRequestedSessionId(t.session().getId());
      assertTrue(request.isRequestedSessionIdValid());
      return request;
    }).header(t.header(), t.value())
        .contentType("application/json").content(body));
  }

  private void success(Ticket t, String email) throws Exception {
    submit(t, body(email, input)).andExpect(status().isOk())
        .andExpect(content().json("""
            {"userId":"1","fullName":"Iris","email":"iris@example.org",
             "birthDate":"1990-01-02","gender":"OTHER","createdAt":"1970-01-01T00:00:00Z"}
            """, JsonCompareMode.STRICT));
    checkAuth(((SecurityContext) t.session().getAttribute(KEY)).getAuthentication(), EMAIL);
  }

  private String error(Ticket t, String body, int http, String code) throws Exception {
    var result = submit(t, body).andExpect(status().is(http))
        .andExpect(content().contentTypeCompatibleWith("application/problem+json"))
        .andExpect(jsonPath("$.status").value(http)).andExpect(jsonPath("$.code").value(code))
        .andExpect(jsonPath("$.title").isNotEmpty()).andExpect(jsonPath("$.detail").isNotEmpty())
        .andReturn();
    if (http == 500) {
      if (mockingDetails(repo).getInvocations().size() == 1) {
        var failure = assertInstanceOf(AuthenticationServiceException.class, result.getResolvedException());
        assertInstanceOf(DataAccessResourceFailureException.class, failure.getCause());
      } else {
        assertInstanceOf(DataAccessResourceFailureException.class, result.getResolvedException());
      }
    }
    var text = result.getResponse().getContentAsString(java.nio.charset.StandardCharsets.UTF_8);
    assertFalse(text.contains(input) || text.contains(user.getPasswordHash()) || text.contains("internal-marker")
        || text.contains("Exception") || text.contains(EMAIL) || text.contains(OTHER));
    assertNull(t.session().getAttribute(KEY));
    return text;
  }

  @Test void auth01() throws Exception {
    success(ticket(), EMAIL);
    verify(repo, times(2)).findByEmail(EMAIL);
    verifyNoMoreInteractions(repo);
  }

  @Test void auth02() throws Exception { error(ticket(), body(EMAIL, input+"!"), 401, "INVALID_CREDENTIALS"); }
  @Test void auth03() throws Exception { error(ticket(), body(OTHER, input), 401, "INVALID_CREDENTIALS"); }
  @Test void auth04() throws Exception { success(ticket(), "IRIS@EXAMPLE.ORG"); }

  private void invalid(String email, String secret, String field) throws Exception {
    var text = error(ticket(), body(email, secret), 400, "VALIDATION_ERROR");
    assertTrue(mapper.readTree(text).get("errors").has(field));
    verifyNoInteractions(repo);
  }

  @Test void auth05() throws Exception { invalid("", input, "email"); invalid(null, input, "email"); }
  @Test void auth06() throws Exception { invalid("bad", input, "email"); }
  @Test void auth07() throws Exception { invalid(EMAIL, "", "password"); invalid(EMAIL, null, "password"); }
  @Test void auth08() throws Exception { invalid(EMAIL, "x".repeat(129), "password"); }

  @Test void auth09() throws Exception {
    error(ticket(), "{", 400, "INVALID_REQUEST_BODY");
    verifyNoInteractions(repo);
  }

  @Test void auth10() throws Exception {
    mvc.perform(post(LOGIN).contentType("application/json").content(body(EMAIL, input)))
        .andExpect(status().isForbidden());
    verifyNoInteractions(repo);
  }

  @Test void auth11() throws Exception {
    var t = ticket();
    submit(new Ticket(t.session(), t.header(), "invalid"), body(EMAIL, input)).andExpect(status().isForbidden());
    verifyNoInteractions(repo);
  }

  @Test void auth12() throws Exception {
    mvc.perform(get(LOGIN)).andExpect(status().isForbidden());
    verifyNoInteractions(repo);
  }

  @Test void auth13() throws Exception {
    when(repo.findByEmail(EMAIL)).thenThrow(new DataAccessResourceFailureException("internal-marker"));
    error(ticket(), body(EMAIL, input), 500, "INTERNAL_ERROR");
    verify(repo).findByEmail(EMAIL);
  }

  @Test void auth14() throws Exception {
    when(repo.findByEmail(EMAIL)).thenReturn(Optional.of(user))
        .thenThrow(new DataAccessResourceFailureException("internal-marker"));
    error(ticket(), body(EMAIL, input), 500, "INTERNAL_ERROR");
    verify(repo, times(2)).findByEmail(EMAIL);
  }

  @Test void auth15() throws Exception {
    when(repo.findByEmail(EMAIL)).thenReturn(Optional.of(user)).thenReturn(Optional.empty());
    error(ticket(), body(EMAIL, input), 401, "INVALID_CREDENTIALS");
    verify(repo, times(2)).findByEmail(EMAIL);
  }

  @Test void identicalErrors() throws Exception {
    var wrong = error(ticket(), body(EMAIL, input+"!"), 401, "INVALID_CREDENTIALS");
    var unknown = error(ticket(), body(OTHER, input), 401, "INVALID_CREDENTIALS");
    assertTrue(wrong.equals(unknown));
  }

  @Test void renewal() throws Exception {
    var t = ticket();
    String before = t.session().getId();
    success(t, EMAIL);
    assertFalse(before.equals(t.session().getId()));
    submit(t, body(EMAIL, input)).andExpect(status().isForbidden());
    success(ticket(t.session()), EMAIL);
  }

  @Test void foreignToken() throws Exception {
    var first = ticket();
    var second = ticket();
    submit(new Ticket(second.session(), first.header(), first.value()), body(EMAIL, input))
        .andExpect(status().isForbidden());
    verifyNoInteractions(repo);
  }

  @Test void retry() throws Exception {
    var t = ticket();
    error(t, body(EMAIL, input+"!"), 401, "INVALID_CREDENTIALS");
    success(t, EMAIL);
  }

  @Test void isolatedSessions() throws Exception {
    var second = new User("2", "Ana", user.getBirthDate(), OTHER, Gender.OTHER,
        encoder.encode(input), Instant.EPOCH);
    when(repo.findByEmail(OTHER)).thenReturn(Optional.of(second));
    var a = ticket();
    var b = ticket();
    success(a, EMAIL);
    submit(b, body(OTHER, input)).andExpect(status().isOk()).andExpect(jsonPath("$.email").value(OTHER));
    checkAuth(((SecurityContext) b.session().getAttribute(KEY)).getAuthentication(), OTHER);

    mvc.perform(get(CSRF).session(a.session())).andExpect(status().isOk())
        .andExpect(request().attribute("observedIdentity", EMAIL));
    mvc.perform(get(CSRF).session(b.session())).andExpect(status().isOk())
        .andExpect(request().attribute("observedIdentity", OTHER));
  }

  private static final String LOGOUT = "/api/auth/logout";
  private static final String ME = "/api/auth/me";

  private Ticket loginWithInitialTicket() throws Exception {
    var initial = ticket();
    success(initial, EMAIL);
    return initial;
  }

  private Ticket authenticatedTicket() throws Exception {
    return ticket(loginWithInitialTicket().session());
  }

  private void profile(MockHttpSession session) throws Exception {
    mvc.perform(get(ME).session(session)).andExpect(status().isOk())
        .andExpect(jsonPath("$.email").value(EMAIL));
  }

  private ResultActions logout(Ticket t) throws Exception {
    return mvc.perform(post(LOGOUT).session(t.session()).header(t.header(), t.value()));
  }

  @Test void out01() throws Exception {
    profile(loginWithInitialTicket().session());
  }

  @Test void out02() throws Exception {
    var session = authenticatedTicket().session();
    mvc.perform(post(LOGOUT).session(session)).andExpect(status().isForbidden());
    profile(session);
  }

  @Test void out03() throws Exception {
    var t = authenticatedTicket();
    logout(new Ticket(t.session(), t.header(), "invalid")).andExpect(status().isForbidden());
    profile(t.session());
  }

  @Test void out04() throws Exception {
    var initial = loginWithInitialTicket();
    logout(initial).andExpect(status().isForbidden());
    profile(initial.session());
  }

  @Test void out05(@Autowired org.springframework.security.web.SecurityFilterChain chain) throws Exception {
    var filters = chain.getFilters().stream().map(f -> f.getClass().getSimpleName()).toList();
    int csrf = filters.indexOf("CsrfFilter");
    int exit = filters.indexOf("LogoutFilter");
    assertTrue(csrf >= 0 && csrf < exit && exit < filters.indexOf("AuthorizationFilter"));
    logout(authenticatedTicket()).andExpect(status().isNoContent());
  }

  @Test void out06() throws Exception {
    var result = logout(authenticatedTicket()).andExpect(status().isNoContent())
        .andExpect(content().bytes(new byte[0])).andExpect(header().doesNotExist("Location"))
        .andReturn();
    assertNull(result.getResponse().getRedirectedUrl());
  }

  @Test void out07() throws Exception {
    var t = authenticatedTicket();
    assertFalse(t.session().isInvalid());
    logout(t).andExpect(status().isNoContent());
    assertTrue(t.session().isInvalid());
  }

  @Test void out08() throws Exception {
    var t = authenticatedTicket();
    var saved = (SecurityContext) t.session().getAttribute(KEY);
    checkAuth(saved.getAuthentication(), EMAIL);
    logout(t).andExpect(status().isNoContent());
    assertNull(saved.getAuthentication());
  }

  @Test void out09() throws Exception {
    var t = authenticatedTicket();
    logout(t).andExpect(status().isNoContent());
    assertTrue(t.session().isInvalid());
    mvc.perform(get(ME)).andExpect(status().isUnauthorized());
  }

  @Test void out10() throws Exception {
    var t = authenticatedTicket();
    logout(t).andExpect(status().isNoContent());
    var next = ticket();
    logout(new Ticket(next.session(), t.header(), t.value())).andExpect(status().isForbidden());
  }

  @Test void out11() throws Exception {
    var initial = loginWithInitialTicket();
    profile(initial.session());
    var renewed = ticket(initial.session());
    logout(renewed).andExpect(status().isNoContent());
    assertTrue(renewed.session().isInvalid());
    mvc.perform(get(ME)).andExpect(status().isUnauthorized());
    var next = ticket();
    success(next, EMAIL);
    profile(next.session());
  }

  @Test void out12() throws Exception {
    var t = authenticatedTicket();
    mvc.perform(get(LOGOUT).session(t.session())).andExpect(status().isForbidden());
    profile(t.session());
  }

  @Test void out13() throws Exception {
    var first = authenticatedTicket();
    var second = authenticatedTicket();
    logout(first).andExpect(status().isNoContent());
    assertTrue(first.session().isInvalid());
    profile(second.session());
  }

  @Test void out14() throws Exception {
    mvc.perform(get(ME)).andExpect(status().isUnauthorized());
    verifyNoInteractions(repo);
  }
}
