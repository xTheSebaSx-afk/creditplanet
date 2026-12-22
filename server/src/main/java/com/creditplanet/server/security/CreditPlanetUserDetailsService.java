package com.creditplanet.server.security;

import java.util.Locale;
import java.util.Optional;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.creditplanet.server.model.User;
import com.creditplanet.server.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CreditPlanetUserDetailsService implements UserDetailsService {
  private final UserRepository userRepository;

  @Override
  public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
    String normalizedEmail = username.strip().toLowerCase(Locale.ROOT);
    Optional<User> userFound = userRepository.findByEmail(normalizedEmail);

    User user = userFound.orElseThrow(
        () -> new UsernameNotFoundException("Usuario no encontrado"));

    UserDetails userDetail = org.springframework.security.core.userdetails.User
    .withUsername(user.getEmail())
    .password(user.getPasswordHash())
    .roles("USER")
    .build();

    return userDetail;
  }
}
