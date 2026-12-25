package com.creditplanet.server.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class CorsConfig {

  @Bean
  public UrlBasedCorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration corsConfig = new CorsConfiguration();
    List<String> origins = List.of("http://localhost:5173");
    corsConfig.setAllowedOrigins(origins);

    List<String> methods = List.of("GET", "POST");
    corsConfig.setAllowedMethods(methods);

    List<String> headers = List.of("Content-Type", "X-CSRF-TOKEN");
    corsConfig.setAllowedHeaders(headers);

    corsConfig.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource corsConfigSource = new UrlBasedCorsConfigurationSource();

    corsConfigSource.registerCorsConfiguration("/api/**", corsConfig);

    return corsConfigSource;
  }
}