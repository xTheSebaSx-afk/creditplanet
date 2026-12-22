package com.creditplanet.server.security;

import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import com.creditplanet.server.controller.RegistrationMvcSupport;

class RegistrationSecurityTest extends RegistrationMvcSupport {
  @Test void missingToken() throws Exception {
    mvc.perform(post(URL).contentType("application/json").content(BODY))
        .andExpect(status().isForbidden());
    verifyNoInteractions(service);
  }

  @Test void invalidToken() throws Exception {
    mvc.perform(registration(BODY, true)).andExpect(status().isForbidden());
    verifyNoInteractions(service);
  }

  @ParameterizedTest
  @ValueSource(strings = {"/api/private", URL})
  void deniedGet(String path) throws Exception {
    mvc.perform(get(path)).andExpect(status().isForbidden());
    verifyNoInteractions(service);
  }
}
