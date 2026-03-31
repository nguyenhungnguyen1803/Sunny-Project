package com.sunny.controller;

import com.sunny.dto.AuthRequest;
import com.sunny.dto.AuthResponse;
import com.sunny.dto.RegisterRequest;
import com.sunny.repository.UserRepository;
import com.sunny.service.AuthService;
import com.sunny.service.EmailService;
import com.sunny.service.OtpService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    private final AuthService authService;
    private final EmailService emailService;
    private final OtpService otpService;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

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

    @PostMapping("/register/send-otp")
    public ResponseEntity<?> sendRegisterOtp(@RequestBody RegisterRequest request) {
        String email = request.getEmail();
        String username = request.getUsername();

        if (email == null || email.trim().isEmpty() || username == null || username.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", "Email và Tên đăng nhập không được để trống!"));
        }

        // Check if username already exists
        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", "Username đã tồn tại!"));
        }

        // Check if email already exists
        if (userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", "Email đã tồn tại!"));
        }

        try {
            String otp = otpService.generateOtp(email);
            emailService.sendOtp(email, otp);
            return ResponseEntity.ok(java.util.Collections.singletonMap("message", "Mã xác nhận (OTP) đã được gửi đến email của bạn!"));
        } catch (Exception e) {
            System.err.println("Error sending registration OTP email: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(java.util.Collections.singletonMap("message", "Không thể gửi email OTP. Vui lòng thử lại!"));
        }
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        String email = request.getEmail();
        String otp = request.getOtp();

        if (email == null || otp == null || email.trim().isEmpty() || otp.trim().isEmpty()) {
            return ResponseEntity.badRequest().body(AuthResponse.error("Thiếu mã xác nhận OTP!"));
        }

        if (!otpService.validateOtp(email, otp)) {
            return ResponseEntity.badRequest().body(AuthResponse.error("Mã OTP không đúng hoặc đã hết hạn!"));
        }

        AuthResponse response = authService.register(request);
        if (response.isSuccess()) {
            otpService.clearOtp(email);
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

    /**
     * Step 1: Forgot Password - Send OTP to email
     */
    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");

        if (email == null || email.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Email không được để trống!"));
        }

        // Check if email exists in database
        if (!userRepository.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Email không tồn tại!"));
        }

        try {
            // Generate OTP and save to cache
            String otp = otpService.generateOtp(email);

            // Send OTP via email
            emailService.sendOtp(email, otp);

            return ResponseEntity
                    .ok(java.util.Collections.singletonMap("message", "OTP đã được gửi đến email của bạn!"));
        } catch (Exception e) {
            System.err.println("Error sending OTP email: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(java.util.Collections.singletonMap("message", "Không thể gửi email. Vui lòng thử lại sau!"));
        }
    }

    /**
     * Step 2: Verify OTP code
     */
    @PostMapping("/verify-otp")
    public ResponseEntity<?> verifyOtp(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");

        if (email == null || otp == null || email.trim().isEmpty() || otp.trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Email và OTP không được để trống!"));
        }

        if (otpService.validateOtp(email, otp)) {
            return ResponseEntity.ok(java.util.Collections.singletonMap("message", "Mã OTP hợp lệ!"));
        }

        return ResponseEntity.badRequest().body(java.util.Collections.singletonMap("message", "Mã OTP không đúng!"));
    }

    /**
     * Step 3: Reset password after OTP verification
     */
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        String newPassword = request.get("newPassword");

        if (email == null || otp == null || newPassword == null) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Thiếu thông tin bắt buộc!"));
        }

        if (newPassword.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Mật khẩu phải có ít nhất 6 ký tự!"));
        }

        // Verify OTP again to ensure request is valid
        if (!otpService.validateOtp(email, otp)) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Mã OTP không đúng hoặc đã hết hạn!"));
        }

        // Find user by email
        java.util.Optional<com.sunny.entity.User> userOptional = userRepository.findByEmail(email);
        if (!userOptional.isPresent()) {
            return ResponseEntity.badRequest()
                    .body(java.util.Collections.singletonMap("message", "Người dùng không tồn tại!"));
        }

        try {
            // Update password with encrypted version
            com.sunny.entity.User user = userOptional.get();
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.save(user);

            // Clear OTP after successful password reset
            otpService.clearOtp(email);

            System.out.println("Password reset successful for: " + email);
            return ResponseEntity.ok(java.util.Collections.singletonMap("message", "Đặt lại mật khẩu thành công!"));
        } catch (Exception e) {
            System.err.println("Error resetting password: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(java.util.Collections.singletonMap("message", "Có lỗi xảy ra. Vui lòng thử lại!"));
        }
    }
}
