package com.creditplanet.server.dto.user;

import java.time.Instant;
import java.time.LocalDate;

import com.creditplanet.server.model.Gender;

import lombok.AllArgsConstructor;
import lombok.Getter;

@AllArgsConstructor
@Getter
public class UserResponse {
  private String userId;
  private String fullName;
  private LocalDate birthDate;
  private String email;
  private Gender gender;
  private Instant createdAt;
}
