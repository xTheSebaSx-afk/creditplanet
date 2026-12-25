package com.creditplanet.server.security;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.time.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfSystemProperty;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;

import com.creditplanet.server.model.*;
import com.creditplanet.server.repository.UserRepository;

@EnabledIfSystemProperty(named = "cors.browser", matches = ".+")
@SpringBootTest(classes = SessionContainerTest.Web.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT,
    properties = {"spring.config.name=isolated-session-test", "server.address=127.0.0.1",
        "spring.main.banner-mode=off", "logging.level.root=ERROR"})
class CorsBrowserTest {
  @MockitoBean UserRepository repo;
  @Autowired PasswordEncoder encoder;
  @Value("${local.server.port}") int port;

  @DynamicPropertySource
  static void settings(DynamicPropertyRegistry registry) throws IOException {
    SessionContainerTest.settings(registry);
  }

  @Test void credentialedBrowserFlow(@TempDir Path profile) throws Exception {
    String input = UUID.randomUUID().toString();
    String email = "iris@example.org";
    var user = new User("1", "Iris", LocalDate.of(1990, 1, 2), email, Gender.OTHER,
        encoder.encode(input), Instant.EPOCH);
    when(repo.findByEmail(email)).thenReturn(Optional.of(user));
    // Synchronous XHR keeps the test page loading until the final browser verdict.
    String page = """
        <!doctype html><body><script>
        document.currentScript.remove();
        const api = "http://localhost:%d/api/auth/";
        let step = 0;
        function call(method, path, status, csrf, data, extra) {
          step++;
          const xhr = new XMLHttpRequest();
          xhr.open(method, api + path, false);
          xhr.withCredentials = true;
          if (csrf) xhr.setRequestHeader(csrf.headerName, csrf.token);
          if (data) xhr.setRequestHeader("Content-Type","application/json");
          if (extra) xhr.setRequestHeader("X-Unlisted","test");
          try { xhr.send(data ? JSON.stringify(data) : null); }
          catch (e) { if (extra && e.name === "NetworkError") return; throw e; }
          if (extra || xhr.status !== status) throw Error();
          return xhr.responseText;
        }
        try {
          const first = JSON.parse(call("GET","csrf",200));
          call("GET","me",401);
          call("POST","login",403,null,{});
          call("POST","login",400,first,{});
          call("POST","login",200,first,{email:"iris@example.org",password:"%s"});
          if (JSON.parse(call("GET","me",200)).email !== "iris@example.org") throw Error();
          const next = JSON.parse(call("GET","csrf",200));
          call("POST","logout",0,next,null,true);
          call("GET","me",200);
          call("POST","logout",204,next);
          call("GET","me",401);
          document.body.textContent = "CORS_PASS";
        } catch (e) { document.body.textContent = "FAIL_STEP_" + step; }
        </script></body>
        """.formatted(port, input);
    var site = HttpServer.create(new InetSocketAddress("127.0.0.1", 5173), 0);
    String path = "/" + UUID.randomUUID();
    site.createContext(path, exchange -> {
      try (exchange) {
        var data = page.getBytes(StandardCharsets.UTF_8);
        exchange.getResponseHeaders().set("Content-Type", "text/html; charset=utf-8");
        exchange.getResponseHeaders().set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(200, data.length);
        exchange.getResponseBody().write(data);
      }
    });
    site.start();
    try {
      var browser = new ProcessBuilder(System.getProperty("cors.browser"), "--headless", "--dump-dom",
          "--no-first-run", "--disable-background-networking", "--no-default-browser-check",
          "--user-data-dir=" + profile, "http://localhost:5173" + path)
          .redirectError(ProcessBuilder.Redirect.DISCARD).start();
      try {
        assertTrue(browser.waitFor(60, TimeUnit.SECONDS), "Browser timeout");
        var html = new String(browser.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        var failure = java.util.regex.Pattern.compile("FAIL_STEP_[0-9]+").matcher(html);
        assertTrue(html.replaceAll("\\s+", "").contains("<body>CORS_PASS</body>"),
            failure.find() ? failure.group() : "No browser verdict. Exit " + browser.exitValue()
                + ", length " + html.length() + ", error page " + html.contains("ERR_"));
        verify(repo, atLeast(2)).findByEmail(email);
      } finally {
        if (browser.isAlive()) browser.destroy();
      }
    } finally {
      site.stop(0);
    }
  }
}
