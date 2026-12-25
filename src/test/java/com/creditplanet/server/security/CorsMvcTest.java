package com.creditplanet.server.security;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;
import static org.springframework.http.HttpHeaders.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import java.time.*;
import java.util.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.*;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import tools.jackson.databind.json.JsonMapper;
import com.creditplanet.server.model.*;
import com.creditplanet.server.repository.UserRepository;

@SpringJUnitWebConfig(LoginMvcTest.Web.class)
class CorsMvcTest {
  private static final String SITE = "http://localhost:5173";
  private static final String FOREIGN = "https://outside.example";
  private static final String BASE = "/api/auth/";
  private static final String EMAIL = "iris@example.org";
  private static final String TOKEN = "X-CSRF-TOKEN";
  private static final String EXTRA = "X-Unlisted";
  private final JsonMapper mapper = JsonMapper.builder().build();
  private final String secret = UUID.randomUUID().toString();
  private final MockHttpSession session = new MockHttpSession();
  @MockitoBean UserRepository repo;
  @Autowired PasswordEncoder encoder;
  private MockMvc mvc;

  @BeforeEach void setup(@Autowired WebApplicationContext context) {
    mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
  }

  private ResultActions origin(String site) throws Exception {
    return mvc.perform(get(BASE + "csrf").header(ORIGIN, site));
  }

  private ResultActions allowed(ResultActions result, int code) throws Exception {
    return result.andExpect(status().is(code))
        .andExpect(header().stringValues(ACCESS_CONTROL_ALLOW_ORIGIN, SITE))
        .andExpect(header().string(ACCESS_CONTROL_ALLOW_CREDENTIALS, "true"));
  }

  private void denied(ResultActions result) throws Exception {
    result.andExpect(status().isForbidden()).andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_ORIGIN))
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_CREDENTIALS));
  }

  private ResultActions preflight(String site, String path, String method, String... headers) throws Exception {
    var request = options(BASE + path).header(ORIGIN, site).header(ACCESS_CONTROL_REQUEST_METHOD, method);
    if (headers.length > 0) request.header(ACCESS_CONTROL_REQUEST_HEADERS, String.join(", ", headers));
    return mvc.perform(request);
  }

  private Set<String> values(MvcResult result, String header) {
    var values = new TreeSet<String>(String.CASE_INSENSITIVE_ORDER);
    for (String line : result.getResponse().getHeaders(header)) {
      for (String value : line.split(",")) values.add(value.strip());
    }
    return values;
  }

  private MvcResult accepted(String path, String method, String... headers) throws Exception {
    var result = allowed(preflight(SITE, path, method, headers), 200).andReturn();
    assertEquals(Set.of("GET", "POST"), values(result, ACCESS_CONTROL_ALLOW_METHODS));
    return result;
  }

  @Test void cors01() throws Exception { allowed(origin(SITE), 200); }
  @Test void cors02() throws Exception { denied(origin(FOREIGN)); }
  @Test void cors03() throws Exception { denied(origin("http://localhost:3000")); }
  @Test void cors04() throws Exception { denied(origin("http://127.0.0.1:5173")); }

  @Test void cors05() throws Exception {
    mvc.perform(get(BASE + "csrf")).andExpect(status().isOk())
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_ORIGIN));
    mvc.perform(get(BASE + "me")).andExpect(status().isUnauthorized());
  }

  @Test void cors06() throws Exception {
    allowed(origin(SITE), 200).andExpect(header().stringValues(ACCESS_CONTROL_ALLOW_ORIGIN, SITE));
  }

  @Test void cors07() throws Exception { accepted("login", "POST", CONTENT_TYPE, TOKEN); }
  @Test void cors08() throws Exception { accepted("register", "POST", CONTENT_TYPE, TOKEN); }
  @Test void cors09() throws Exception { accepted("logout", "POST", TOKEN); }
  @Test void cors10() throws Exception { accepted("me", "GET"); }
  @Test void cors11() throws Exception { denied(preflight(FOREIGN, "login", "POST")); }

  @Test void cors12() throws Exception {
    for (String method : List.of("PUT", "DELETE")) denied(preflight(SITE, "login", method));
  }

  @Test void cors13() throws Exception {
    var result = accepted("login", "POST", TOKEN);
    assertNull(result.getRequest().getSession(false));
    assertNull(result.getRequest().getUserPrincipal());
    assertNull(result.getRequest().getCookies());
  }

  @Test void cors14() throws Exception {
    var result = accepted("login", "POST", CONTENT_TYPE, TOKEN);
    assertNull(result.getHandler());
    assertNull(result.getRequest().getAttribute("observedIdentity"));
    verifyNoInteractions(repo);
  }

  @Test void cors15() throws Exception {
    assertTrue(values(accepted("register", "POST", CONTENT_TYPE), ACCESS_CONTROL_ALLOW_HEADERS).contains(CONTENT_TYPE));
  }

  @Test void cors16() throws Exception {
    assertTrue(values(accepted("logout", "POST", TOKEN), ACCESS_CONTROL_ALLOW_HEADERS).contains(TOKEN));
  }

  @Test void cors17() throws Exception { denied(preflight(SITE, "login", "POST", EXTRA)); }

  @Test void cors18() throws Exception {
    var headers = values(accepted("login", "POST", CONTENT_TYPE, TOKEN, EXTRA), ACCESS_CONTROL_ALLOW_HEADERS);
    assertEquals(2, headers.size());
    assertTrue(headers.containsAll(List.of(CONTENT_TYPE, TOKEN)));
  }

  @Test void cors19() throws Exception { allowed(origin(SITE), 200); }
  @Test void cors20() throws Exception { denied(preflight(FOREIGN, "me", "GET")); }

  private String csrf() throws Exception {
    var result = allowed(mvc.perform(get(BASE + "csrf").session(session).header(ORIGIN, SITE)), 200).andReturn();
    var json = mapper.readTree(result.getResponse().getContentAsByteArray());
    assertEquals(TOKEN, json.get("headerName").asString());
    return json.get("token").asString();
  }

  private ResultActions send(String path, String body, String csrf) throws Exception {
    var request = post(BASE + path).session(session).header(ORIGIN, SITE)
        .contentType("application/json").content(body).with(r -> {
          r.setRequestedSessionId(session.getId());
          return r;
        });
    if (csrf != null) request.header(TOKEN, csrf);
    return mvc.perform(request);
  }

  private String credentials() {
    return mapper.writeValueAsString(Map.of("email", EMAIL, "password", secret));
  }

  private void login() throws Exception {
    var user = new User("1", "Iris", LocalDate.of(1990, 1, 2), EMAIL, Gender.OTHER,
        encoder.encode(secret), Instant.EPOCH);
    when(repo.findByEmail(EMAIL)).thenReturn(Optional.of(user));
    allowed(send("login", credentials(), csrf()), 200).andExpect(jsonPath("$.email").value(EMAIL));
  }

  private void me() throws Exception {
    allowed(mvc.perform(get(BASE + "me").session(session).header(ORIGIN, SITE)), 200)
        .andExpect(jsonPath("$.email").value(EMAIL));
  }

  @Test void cors21() throws Exception {
    String before = session.getId();
    login();
    assertFalse(before.equals(session.getId()));
    me();
  }

  @Test void cors22() throws Exception { login(); me(); }

  @Test void cors23() throws Exception {
    accepted("me", "GET");
    allowed(mvc.perform(get(BASE + "me").header(ORIGIN, SITE)), 401);
  }

  @Test void cors24() throws Exception {
    accepted("login", "POST", CONTENT_TYPE);
    allowed(send("login", credentials(), null), 403);
    verifyNoInteractions(repo);
  }

  @Test void cors25() throws Exception {
    login();
    allowed(send("logout", "", null), 403);
    me();
  }

  @Test void cors26() throws Exception {
    login();
    allowed(send("logout", "", csrf()), 204);
    assertTrue(session.isInvalid());
  }

  @Test void cors27() throws Exception {
    String token = csrf();
    allowed(send("login", "{}", token), 400).andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    allowed(send("login", credentials(), token), 401).andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    allowed(send("login", credentials(), null), 403);
    when(repo.existsByEmail(EMAIL)).thenReturn(true);
    String registration = mapper.writeValueAsString(Map.of("email", EMAIL, "password", secret,
        "fullName", "Iris", "birthDate", "1990-01-02"));
    allowed(send("register", registration, token), 409)
        .andExpect(jsonPath("$.code").value("REGISTRATION_CONFLICT"));
  }

  @Test void cors28() throws Exception {
    denied(mvc.perform(get("/outside").header(ORIGIN, SITE)));
    // The browser needs an explicit grant even when OPTIONS completes with 200.
    mvc.perform(options("/outside").header(ORIGIN, SITE).header(ACCESS_CONTROL_REQUEST_METHOD, "GET"))
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_ORIGIN))
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_CREDENTIALS))
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_METHODS))
        .andExpect(header().doesNotExist(ACCESS_CONTROL_ALLOW_HEADERS));
  }
}
