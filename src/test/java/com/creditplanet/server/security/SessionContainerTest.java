package com.creditplanet.server.security;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.*;
import java.util.*;
import java.util.concurrent.*;

import jakarta.servlet.http.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.*;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import tools.jackson.databind.json.JsonMapper;

import com.creditplanet.server.config.PasswordConfig;
import com.creditplanet.server.config.SecurityConfig;
import com.creditplanet.server.config.CorsConfig;
import com.creditplanet.server.controller.AuthController;
import com.creditplanet.server.exception.GlobalExceptionHandler;
import com.creditplanet.server.model.Gender;
import com.creditplanet.server.model.User;
import com.creditplanet.server.repository.UserRepository;
import com.creditplanet.server.service.AuthService;

@SpringBootTest(classes = SessionContainerTest.Web.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"spring.config.name=isolated-session-test", "server.address=127.0.0.1",
        "spring.main.banner-mode=off", "logging.level.root=ERROR"})
class SessionContainerTest {
  @Configuration(proxyBeanMethods = false)
  @EnableAutoConfiguration(excludeName = {
      "org.springframework.boot.mongodb.autoconfigure.MongoAutoConfiguration",
      "org.springframework.boot.mongodb.autoconfigure.MongoReactiveAutoConfiguration",
      "org.springframework.boot.data.mongodb.autoconfigure.DataMongoAutoConfiguration",
      "org.springframework.boot.data.mongodb.autoconfigure.DataMongoReactiveAutoConfiguration",
      "org.springframework.boot.data.mongodb.autoconfigure.DataMongoRepositoriesAutoConfiguration",
      "org.springframework.boot.data.mongodb.autoconfigure.DataMongoReactiveRepositoriesAutoConfiguration"
  })
  @Import({SecurityConfig.class, CorsConfig.class, PasswordConfig.class, CreditPlanetUserDetailsService.class,
      AuthService.class, AuthController.class, GlobalExceptionHandler.class})
  static class Web {
    @Bean SessionEvents events() { return new SessionEvents(); }
  }

  static class SessionEvents implements HttpSessionListener {
    final BlockingQueue<HttpSession> created = new LinkedBlockingQueue<>();
    final Set<HttpSession> destroyed = ConcurrentHashMap.newKeySet();

    @Override public void sessionCreated(HttpSessionEvent event) { created.add(event.getSession()); }
    @Override public void sessionDestroyed(HttpSessionEvent event) { destroyed.add(event.getSession()); }
  }

  private static final String PREFIX = "server.servlet.session.";
  private static final String EMAIL = "iris@example.org";
  private static final int SHORT_SECONDS = 6;

  // Only supply the session namespace. Never resolve other application settings.
  @DynamicPropertySource
  static void settings(DynamicPropertyRegistry registry) throws IOException {
    try (var stream = SessionContainerTest.class.getResourceAsStream("/application.properties");
         var reader = new BufferedReader(new InputStreamReader(Objects.requireNonNull(stream), StandardCharsets.UTF_8))) {
      var selected = new Properties();
      for (String line : reader.lines().filter(s -> s.stripLeading().startsWith(PREFIX)).toList()) {
        selected.load(new StringReader(line));
      }
      selected.stringPropertyNames().forEach(key -> registry.add(key, () -> selected.getProperty(key)));
    }
  }

  @MockitoBean UserRepository repo;
  @Autowired PasswordEncoder encoder;
  @Autowired Environment environment;
  @Autowired SessionEvents events;
  @Value("${local.server.port}") int port;
  private final JsonMapper mapper = JsonMapper.builder().build();
  private final String input = UUID.randomUUID().toString();
  private final List<HttpClient> clients = new ArrayList<>();

  @BeforeEach void prepare() {
    events.created.clear();
    events.destroyed.clear();
    stub(EMAIL);
  }

  private void stub(String email) {
    var user = new User(email, "Test", LocalDate.of(1995, 1, 2), email, Gender.OTHER,
        encoder.encode(input), Instant.EPOCH);
    when(repo.findByEmail(email)).thenReturn(Optional.of(user));
  }

  @AfterEach void closeClients() { clients.forEach(HttpClient::close); }

  private HttpClient client() {
    var client = HttpClient.newBuilder().cookieHandler(new CookieManager(null, CookiePolicy.ACCEPT_ORIGINAL_SERVER))
        .proxy(ProxySelector.of(null)).version(HttpClient.Version.HTTP_1_1).build();
    clients.add(client);
    return client;
  }

  private HttpRequest.Builder request(String path) {
    return HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port + "/api/auth/" + path))
        .timeout(Duration.ofSeconds(30));
  }

  private HttpResponse<String> get(HttpClient client, String path, int status) throws Exception {
    var result = client.send(request(path).GET().build(), HttpResponse.BodyHandlers.ofString());
    assertEquals(status, result.statusCode());
    return result;
  }

  private void login(HttpClient client, HttpResponse<String> csrf, String email, int status) throws Exception {
    var token = mapper.readTree(csrf.body());
    var body = mapper.writeValueAsString(Map.of("email", email, "password", input));
    var post = request("login").header(token.get("headerName").asString(), token.get("token").asString())
        .header("Content-Type", "application/json").POST(HttpRequest.BodyPublishers.ofString(body)).build();
    var response = client.send(post, HttpResponse.BodyHandlers.ofString());
    assertEquals(status, response.statusCode());
    if (status == 200) {
      assertEquals(email, mapper.readTree(response.body()).get("email").asString());
      checkCookie(response);
    }
  }

  private void profile(HttpClient client, String email) throws Exception {
    assertEquals(email, mapper.readTree(get(client, "me", 200).body()).get("email").asString());
  }

  private HttpSession created() throws Exception {
    var session = events.created.poll(3, TimeUnit.SECONDS);
    assertNotNull(session);
    return session;
  }

  private HttpSession authenticate(HttpClient client, String email) throws Exception {
    login(client, get(client, "csrf", 200), email, 200);
    return created();
  }

  private Set<String> attributes(HttpResponse<String> response) {
    var cookie = response.headers().allValues("Set-Cookie").stream()
        .filter(s -> s.startsWith("JSESSIONID=")).findFirst();
    assertTrue(cookie.isPresent());
    String[] parts = cookie.get().split(";");
    var flags = new HashSet<String>();
    for (int i = 1; i < parts.length; i++) flags.add(parts[i].strip().toLowerCase(Locale.ROOT));
    return flags;
  }

  private void checkCookie(HttpResponse<String> response) {
    var flags = attributes(response);
    assertTrue(flags.contains("httponly"));
    assertTrue(flags.contains("samesite=lax"));
    assertFalse(flags.contains("secure"));
  }

  @Test void cookie01() {
    assertEquals("15m", environment.getProperty(PREFIX + "timeout"));
    assertEquals("true", environment.getProperty(PREFIX + "cookie.http-only"));
    assertEquals("lax", environment.getProperty(PREFIX + "cookie.same-site"));
    assertEquals("false", environment.getProperty(PREFIX + "cookie.secure"));
  }

  @Test void cookie02() throws Exception {
    get(client(), "csrf", 200);
    assertEquals(900, created().getMaxInactiveInterval());
  }

  @Test void cookie03() throws Exception {
    assertTrue(attributes(get(client(), "csrf", 200)).contains("httponly"));
  }

  @Test void cookie04() throws Exception {
    assertTrue(attributes(get(client(), "csrf", 200)).contains("samesite=lax"));
  }

  @Test void cookie05() throws Exception {
    assertFalse(attributes(get(client(), "csrf", 200)).contains("secure"));
  }

  @Test void cookie06() throws Exception {
    var owner = client();
    authenticate(owner, EMAIL);
    profile(owner, EMAIL);
    get(client(), "me", 401);
  }

  @Test void cookie07() throws Exception {
    var automatic = client();
    authenticate(automatic, EMAIL);
    // The application supplies neither a cookie header nor a session identifier.
    profile(automatic, EMAIL);
    profile(automatic, EMAIL);
  }

  private HttpSession shortSession(HttpClient client) throws Exception {
    var session = authenticate(client, EMAIL);
    assertEquals(900, session.getMaxInactiveInterval());
    session.setMaxInactiveInterval(SHORT_SECONDS);
    return session;
  }

  private void idle() throws InterruptedException {
    Thread.sleep(Duration.ofSeconds(SHORT_SECONDS + 1));
  }

  @Test void session01() throws Exception {
    var owner = client();
    shortSession(owner);
    Thread.sleep(Duration.ofSeconds(1));
    profile(owner, EMAIL);
  }

  @Test void session02() throws Exception {
    var owner = client();
    var session = shortSession(owner);
    idle();
    // Tomcat can detect inactivity lazily on the next access.
    get(owner, "me", 401);
    assertTrue(events.destroyed.contains(session));
  }

  @Test void session03() throws Exception {
    var owner = client();
    var session = shortSession(owner);
    long before = session.getLastAccessedTime();
    Thread.sleep(Duration.ofSeconds(4));
    profile(owner, EMAIL);
    Thread.sleep(Duration.ofSeconds(4));
    profile(owner, EMAIL);
    assertTrue(session.getLastAccessedTime() > before);
    assertFalse(events.destroyed.contains(session));
  }

  @Test void session04() throws Exception {
    var owner = client();
    shortSession(owner);
    idle();
    get(owner, "me", 401);
  }

  @Test void session05() throws Exception {
    var owner = client();
    shortSession(owner);
    var old = get(owner, "csrf", 200);
    idle();
    get(owner, "me", 401);
    get(owner, "csrf", 200);
    login(owner, old, EMAIL, 403);
  }

  @Test void session06() throws Exception {
    var owner = client();
    shortSession(owner);
    idle();
    get(owner, "me", 401);
    authenticate(owner, EMAIL);
    profile(owner, EMAIL);
  }

  @Test void session07() throws Exception {
    String other = "ana@example.org";
    stub(other);
    var first = client();
    var second = client();
    authenticate(second, other);
    shortSession(first);
    profile(second, other);
    idle();
    get(first, "me", 401);
    profile(second, other);
  }
}
