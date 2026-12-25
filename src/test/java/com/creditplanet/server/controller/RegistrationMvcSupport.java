package com.creditplanet.server.controller;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers.springSecurity;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Import;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.context.junit.jupiter.web.SpringJUnitWebConfig;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.web.servlet.config.annotation.EnableWebMvc;
import tools.jackson.databind.json.JsonMapper;

import com.creditplanet.server.config.SecurityConfig;
import com.creditplanet.server.config.CorsConfig;
import com.creditplanet.server.exception.GlobalExceptionHandler;
import com.creditplanet.server.service.AuthService;

@SpringJUnitWebConfig(RegistrationMvcSupport.WebConfig.class)
public abstract class RegistrationMvcSupport {
  @Configuration
  @EnableWebMvc
  @EnableWebSecurity
  @Import({SecurityConfig.class, CorsConfig.class, AuthController.class, GlobalExceptionHandler.class,
      com.creditplanet.server.config.PasswordConfig.class,
      com.creditplanet.server.security.CreditPlanetUserDetailsService.class})
  static class WebConfig {}

  @MockitoBean protected AuthService service;
  @MockitoBean private com.creditplanet.server.repository.UserRepository repository;
  protected MockMvc mvc;
  protected static final String URL = "/api/auth/register";
  protected static final String BODY = """
      {"fullName":"Ana Ruiz","email":"ana@example.org","birthDate":"1995-02-03",
       "gender":"OTHER","password":"%s"}
      """.formatted("x".repeat(20));

  @BeforeEach
  void setup(@Autowired WebApplicationContext context) {
    mvc = MockMvcBuilders.webAppContextSetup(context).apply(springSecurity()).build();
  }

  protected MockHttpServletRequestBuilder registration(String body, boolean corrupt) throws Exception {
    var result = mvc.perform(get("/api/auth/csrf")).andExpect(status().isOk()).andReturn();
    var session = (MockHttpSession) result.getRequest().getSession(false);
    assertNotNull(session);
    var json = JsonMapper.builder().build().readTree(result.getResponse().getContentAsByteArray());
    String header = json.get("headerName").asString();
    String token = json.get("token").asString();
    assertFalse(header.isBlank());
    assertFalse(token.isBlank());
    return post(URL).session(session).header(header, corrupt ? token + "!" : token)
        .contentType("application/json").content(body);
  }
}
