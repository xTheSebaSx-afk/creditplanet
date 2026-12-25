package com.creditplanet.server.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.Http403ForbiddenEntryPoint;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.DelegatingSecurityContextRepository;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.RequestAttributeSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.AnyRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

  @Bean
  public SecurityFilterChain securityFilterChain(HttpSecurity http, SecurityContextRepository securityContextRepository,
      CsrfTokenRepository csrfTokenRepository, AuthenticationEntryPoint unauthorizedEntryPoint,
      UrlBasedCorsConfigurationSource corsConfiguration) throws Exception {

    http.authorizeHttpRequests(auth -> auth
        .requestMatchers(HttpMethod.POST, "/api/auth/register").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/auth/csrf").permitAll()
        .requestMatchers(HttpMethod.POST, "/api/auth/login").permitAll()
        .requestMatchers(HttpMethod.GET, "/api/auth/me").authenticated()
        .anyRequest().denyAll());

    http.cors((cors) -> cors.configurationSource(corsConfiguration));
    http.securityContext((context) -> context.securityContextRepository(securityContextRepository));
    http.csrf(context -> context.csrfTokenRepository(csrfTokenRepository));

    RequestMatcher meRequestMatcher = PathPatternRequestMatcher.pathPattern(HttpMethod.GET, "/api/auth/me");

    http.exceptionHandling(exceptions -> exceptions
        .defaultAuthenticationEntryPointFor(
            unauthorizedEntryPoint,
            meRequestMatcher)
        .defaultAuthenticationEntryPointFor(
            new Http403ForbiddenEntryPoint(),
            AnyRequestMatcher.INSTANCE));

    http.logout((log) -> log.logoutUrl("/api/auth/logout").invalidateHttpSession(true).clearAuthentication(true)
        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)));

    return http.build();
  }

  @Bean
  public DaoAuthenticationProvider authenticationProvider(UserDetailsService userDetailsService,
      PasswordEncoder passwordEncoder) {
    DaoAuthenticationProvider daoAuthProvider = new DaoAuthenticationProvider(userDetailsService);
    daoAuthProvider.setPasswordEncoder(passwordEncoder);

    return daoAuthProvider;
  }

  @Bean
  public AuthenticationManager authenticationManager(AuthenticationProvider authenticationProvider) {
    ProviderManager provider = new ProviderManager(authenticationProvider);
    return provider;
  }

  @Bean
  public SecurityContextRepository securityContextRepository() {

    HttpSessionSecurityContextRepository httpSession = new HttpSessionSecurityContextRepository();
    RequestAttributeSecurityContextRepository requestAttribute = new RequestAttributeSecurityContextRepository();

    DelegatingSecurityContextRepository securityContext = new DelegatingSecurityContextRepository(
        requestAttribute,
        httpSession);

    return securityContext;

  }

  @Bean
  public CsrfTokenRepository csrfTokenRepository() {
    HttpSessionCsrfTokenRepository csrfToken = new HttpSessionCsrfTokenRepository();
    return csrfToken;
  }

  @Bean
  public SessionAuthenticationStrategy sessionAuthenticationStrategy(CsrfTokenRepository csrfTokenRepository) {
    ChangeSessionIdAuthenticationStrategy changeSession = new ChangeSessionIdAuthenticationStrategy();
    CsrfAuthenticationStrategy csrfStrategy = new CsrfAuthenticationStrategy(csrfTokenRepository);

    CompositeSessionAuthenticationStrategy composite = new CompositeSessionAuthenticationStrategy(
        List.of(changeSession, csrfStrategy));

    return composite;
  }

  @Bean
  public AuthenticationEntryPoint unauthorizedEntryPoint() {
    HttpStatusEntryPoint entryPoint = new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED);

    return entryPoint;
  }
}
