package com.creditplanet.server.service;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Locale;
import java.util.Optional;

import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.creditplanet.server.dto.auth.LoginRequest;
import com.creditplanet.server.dto.auth.RegisterRequest;
import com.creditplanet.server.dto.user.UserResponse;
import com.creditplanet.server.exception.EmailAlreadyRegisteredException;
import com.creditplanet.server.model.Gender;
import com.creditplanet.server.model.User;
import com.creditplanet.server.repository.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AuthService {
  private final UserRepository userRepository;
  private final PasswordEncoder passwordEncoder;
  private final AuthenticationManager authenticationManager;

  public UserResponse register(RegisterRequest request) {
    String fullName = request.getFullName().strip();
    String email = request.getEmail().strip().toLowerCase(Locale.ROOT);
    String password = request.getPassword();
    LocalDate birthDate = request.getBirthDate();
    Gender gender = request.getGender();

    if (userRepository.existsByEmail(email)) {
      throw new EmailAlreadyRegisteredException("El correo electrónico ya se encuentra registrado.");
    }

    String passwordHash = passwordEncoder.encode(password);

    User user = new User(
        null,
        fullName,
        birthDate,
        email,
        gender,
        passwordHash,
        Instant.now());

    User savedUser;

    try {
      savedUser = userRepository.insert(user);
    } catch (DuplicateKeyException e) {
      throw new EmailAlreadyRegisteredException("El correo ya se encuentra registrado");
    }

    UserResponse res = toUserResponse(savedUser);

    return res;

  }

  public Authentication login(LoginRequest request) {
    String email = request.getEmail();
    String password = request.getPassword();

    UsernamePasswordAuthenticationToken token = UsernamePasswordAuthenticationToken.unauthenticated(email,
        password);

    return authenticationManager.authenticate(token);

  }

  public UserResponse getAuthenticatedUser(Authentication authentication) {
    String email = authentication.getName();

    Optional<User> userFound = userRepository.findByEmail(email);

    User user = userFound.orElseThrow(
        () -> new UsernameNotFoundException("No se encontró al usuario"));

    UserResponse res = toUserResponse(user);
    return res;

  }

  private UserResponse toUserResponse(User user) {
    UserResponse res = new UserResponse(
        user.getUserId(),
        user.getFullName(),
        user.getBirthDate(),
        user.getEmail(),
        user.getGender(),
        user.getCreatedAt());

    return res;
  }
}
