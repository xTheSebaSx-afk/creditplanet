package com.creditplanet.server.exception;

public class EmailAlreadyRegisteredException extends RuntimeException {
  public EmailAlreadyRegisteredException(String message){
    super(message);
  }
}
