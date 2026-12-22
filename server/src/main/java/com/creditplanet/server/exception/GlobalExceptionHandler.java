package com.creditplanet.server.exception;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.security.core.AuthenticationException;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(EmailAlreadyRegisteredException.class)
  public ResponseEntity<ProblemDetail> handleEmailAlreadyRegistered(EmailAlreadyRegisteredException exception) {

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
        "No fue posible registrar el usuario con los datos proporcionados.");
    problem.setTitle("No se pudo completar el registro");
    problem.setProperty("code", "REGISTRATION_CONFLICT");

    return new ResponseEntity<>(problem, HttpStatus.CONFLICT);

  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<ProblemDetail> handleValidationErrors(MethodArgumentNotValidException exception) {
    List<FieldError> fields = exception.getBindingResult().getFieldErrors();

    Map<String, List<String>> errors = new HashMap<>();

    for (FieldError error : fields) {
      String name = error.getField();
      String message = error.getDefaultMessage();

      errors.computeIfAbsent(name, e -> new ArrayList<>()).add(message);
    }

    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Revisa los datos ingresados.");
    problem.setTitle("Datos inválidos");
    problem.setProperty("code", "VALIDATION_ERROR");
    problem.setProperty("errors", errors);

    return new ResponseEntity<>(problem, HttpStatus.BAD_REQUEST);
  }

  @ExceptionHandler(HttpMessageNotReadableException.class)
  public ResponseEntity<ProblemDetail> handleInvalidRequestBody(HttpMessageNotReadableException exception) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST,
        "El formato de los datos enviados no es válido.");
    problem.setTitle("Formato de solicitud inválido");
    problem.setProperty("code", "INVALID_REQUEST_BODY");

    return new ResponseEntity<>(problem, HttpStatus.BAD_REQUEST);

  }

  @ExceptionHandler({
      BadCredentialsException.class,
      UsernameNotFoundException.class
  })
  public ResponseEntity<ProblemDetail> handleInvalidCredentials(AuthenticationException exception) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED,
        "El correo electrónico o la contraseña son incorrectos.");
    problem.setTitle("Credenciales incorrectas");
    problem.setProperty("code", "INVALID_CREDENTIALS");

    return new ResponseEntity<>(problem, HttpStatus.UNAUTHORIZED);
  }

  @ExceptionHandler({
      AuthenticationServiceException.class,
      DataAccessException.class
  })
  public ResponseEntity<ProblemDetail> handleInternalError(
      RuntimeException exception) {
    ProblemDetail problem = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "No fue posible completar la solicitud. Inténtalo nuevamente más tarde.");
    problem.setTitle("Error interno del servidor");
    problem.setProperty("code", "INTERNAL_ERROR");

    return new ResponseEntity<>(problem, HttpStatus.INTERNAL_SERVER_ERROR);
  }
}
