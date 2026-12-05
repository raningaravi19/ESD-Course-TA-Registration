package com.academicerp.ta.controller;

import com.academicerp.ta.dto.AuthConfigStatusDto;
import com.academicerp.ta.dto.UserProfileDto;
import com.academicerp.ta.security.UserPrincipal;
import com.academicerp.ta.service.AuthService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final String googleClientId;

    public AuthController(
            AuthService authService,
            @Value("${spring.security.oauth2.client.registration.google.client-id:}") String googleClientId) {
        this.authService = authService;
        this.googleClientId = googleClientId;
    }

    @GetMapping("/status")
    public ResponseEntity<AuthConfigStatusDto> getAuthStatus() {
        boolean configured = googleClientId != null
                && !googleClientId.isBlank()
                && !googleClientId.startsWith("your-google-client-id");
        return ResponseEntity.ok(new AuthConfigStatusDto(configured, "/oauth2/authorization/google"));
    }

    @GetMapping("/me")
    public ResponseEntity<UserProfileDto> getCurrentUser(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(authService.toProfileDto(principal));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        return ResponseEntity.ok(Map.of("message", "Logged out successfully."));
    }
}
