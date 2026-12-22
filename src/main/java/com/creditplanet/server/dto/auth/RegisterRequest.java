package com.creditplanet.server.dto.auth;

import java.time.LocalDate;

import com.creditplanet.server.model.Gender;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class RegisterRequest {
  @NotBlank(message = "El nombre completo es obligatorio.")
  private String fullName;

  @NotNull(message = "La fecha de nacimiento es obligatoria.")
  @Past(message = "La fecha de nacimiento debe ser anterior a hoy.")
  private LocalDate birthDate;

  @NotBlank(message = "El correo electrónico es obligatorio.")
  @Email(message = "El correo electrónico debe tener un formato válido.")
  private String email;

  private Gender gender;

  @NotBlank(message = "La contraseña es obligatoria.")
  @Size(min = 15, max = 128, message = "La contraseña debe de tener un rango de 15 a 128 caracteres")
  private String password;
}
