package com.creditplanet.server.model;

import java.time.Instant;
import java.time.LocalDate;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@AllArgsConstructor
@Getter
@Setter
@Document(collection = "users")
public class User {
  @Id
  private String userId;
  private String fullName;
  private LocalDate birthDate;

  @Indexed(unique = true)
  private String email;
  private Gender gender;
  private String passwordHash;

  private Instant createdAt;
}
