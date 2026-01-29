package com.sunny.controller;

import com.sunny.dto.AuthRequest;
import com.sunny.dto.AuthResponse;
import com.sunny.dto.RegisterRequest;
import com.sunny.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request,
            jakarta.servlet.http.HttpServletRequest httpRequest) {
        AuthResponse response = authService.login(request);
        if (response.isSuccess()) {
            // Persist security context to session
            jakarta.servlet.http.HttpSession session = httpRequest.getSession(true);
            session.setAttribute(
                    org.springframework.security.web.context.HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY,
                    org.springframework.security.core.context.SecurityContextHolder.getContext());

            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body(response);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(response);
        }
    }

    @GetMapping("/me")
    public ResponseEntity<AuthResponse> getCurrentUser() {
        AuthResponse response = authService.getCurrentUser();
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body(response);
        }
    }

    @PostMapping("/set-password")
    public ResponseEntity<AuthResponse> setPassword(@RequestBody java.util.Map<String, String> request) {
        String password = request.get("password");
        if (password == null || password.length() < 6) {
            return ResponseEntity.badRequest().body(AuthResponse.error("Mật khẩu không hợp lệ!"));
        }

        AuthResponse response = authService.setPassword(password);
        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(401).body(response);
        }
    }
}
