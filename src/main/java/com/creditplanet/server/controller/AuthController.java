package com.creditplanet.server.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.creditplanet.server.dto.auth.LoginRequest;
import com.creditplanet.server.dto.auth.RegisterRequest;
import com.creditplanet.server.dto.user.UserResponse;
import com.creditplanet.server.service.AuthService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
  private final AuthService authService;
  private final SecurityContextRepository securityContextRepository;
  private final SessionAuthenticationStrategy sessionAuthenticationStrategy;

  @PostMapping("/register")
  public ResponseEntity<UserResponse> register(@Valid @RequestBody RegisterRequest request) {
    UserResponse res = authService.register(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(res);
  }

  @GetMapping("/csrf")
  public CsrfToken csrf(CsrfToken token){
    return token;
  }

  @PostMapping("/login")
  public ResponseEntity<UserResponse> login(
    @Valid @RequestBody LoginRequest request,
    HttpServletRequest httpRequest,
    HttpServletResponse httpResponse
  ){
    Authentication auth = authService.login(request);
    UserResponse user = authService.getAuthenticatedUser(auth);

    sessionAuthenticationStrategy.onAuthentication(auth, httpRequest, httpResponse);

    SecurityContext context = SecurityContextHolder.createEmptyContext();
    context.setAuthentication(auth);

    SecurityContextHolder.setContext(context);
    securityContextRepository.saveContext(context, httpRequest, httpResponse);

    return ResponseEntity.ok(user);
  }

  @GetMapping("/me")
  public ResponseEntity<UserResponse> me(Authentication authentication){
    UserResponse user = authService.getAuthenticatedUser(authentication);
    return ResponseEntity.ok(user);
  }

}
