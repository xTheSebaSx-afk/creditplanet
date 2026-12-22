package com.creditplanet.server.repository;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.creditplanet.server.model.User;

public interface UserRepository extends MongoRepository<User, String> {
  public Optional<User> findByEmail(String email);

  public boolean existsByEmail(String email);
}