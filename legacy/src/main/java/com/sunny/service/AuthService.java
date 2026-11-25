package com.sunny.service;

import com.sunny.dto.AuthRequest;
import com.sunny.dto.AuthResponse;
import com.sunny.dto.RegisterRequest;
import com.sunny.entity.User;
import com.sunny.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Collections;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse login(AuthRequest request) {
        Optional<User> userOptional = userRepository.findByUsernameOrEmail(request.getUsername(),
                request.getUsername());

        if (userOptional.isEmpty()) {
            return AuthResponse.error("Username hoặc Email không tồn tại!");
        }


        User user = userOptional.get();

        // Check if account is locked
        if (Boolean.FALSE.equals(user.getIsActive())) {
            return AuthResponse.error("Tài khoản đã bị khóa!");
        }

        // Manual password verification for default accounts or BCrypt for others
        boolean passwordMatches;
        if (user.getUsername().equals("admin") || user.getUsername().equals("customer")
                || user.getUsername().equals("staff")) {
            passwordMatches = user.getPassword().equals(request.getPassword()) ||
                    passwordEncoder.matches(request.getPassword(), user.getPassword());
        } else {
            passwordMatches = passwordEncoder.matches(request.getPassword(), user.getPassword());
        }

        if (!passwordMatches) {
            return AuthResponse.error("Mật khẩu không chính xác!");
        }

        // Update last login timestamp
        user.setLastLoginAt(java.time.LocalDateTime.now());
        userRepository.save(user);

        // Create authorities with ROLE_ prefix (same as CustomUserDetailsService)
        String authority = "ROLE_" + user.getRole().name();
        Collection<GrantedAuthority> authorities = Collections.singletonList(
                new org.springframework.security.core.authority.SimpleGrantedAuthority(authority));

        // Set authentication in security context with authorities
        Authentication authentication = new UsernamePasswordAuthenticationToken(
                user.getUsername(),
                user.getPassword(),
                authorities);
        SecurityContextHolder.getContext().setAuthentication(authentication);

        return AuthResponse.success("Đăng nhập thành công!", user);
    }

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return AuthResponse.error("Username đã tồn tại!");
        }
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return AuthResponse.error("Email đã tồn tại!");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setRole(User.Role.CUSTOMER);
        user.setIsActive(true);

        userRepository.save(user);

        return AuthResponse.success("Đăng ký thành công!", user);
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public User getCurrentUserEntity() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return null;
        }

        User user = null;

        if (auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User) {
            org.springframework.security.oauth2.core.user.OAuth2User oAuth2User = (org.springframework.security.oauth2.core.user.OAuth2User) auth
                    .getPrincipal();
            String email = oAuth2User.getAttribute("email");
            if (email != null) {
                user = userRepository.findByEmail(email).orElse(null);
            }
        }

        if (user == null) {
            String identifier = auth.getName();
            user = userRepository.findByUsername(identifier)
                    .or(() -> userRepository.findByGoogleId(identifier))
                    .or(() -> userRepository.findByEmail(identifier))
                    .orElse(null);
        }

        if (user != null) {
            return userRepository.findById(user.getId()).orElse(user);
        }

        return null;
    }

    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public AuthResponse getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return AuthResponse.error("Chưa đăng nhập!");
        }

        User user = null;

        // Strategy 1: If OAuth2User, prioritize finding by email from attributes
        if (auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User) {
            org.springframework.security.oauth2.core.user.OAuth2User oAuth2User = (org.springframework.security.oauth2.core.user.OAuth2User) auth
                    .getPrincipal();
            String email = oAuth2User.getAttribute("email");
            System.out.println("GetCurrentUser (OAuth) - Email: " + email);
            if (email != null) {
                user = userRepository.findByEmail(email).orElse(null);
            }
        }

        // Strategy 2: Use identifier lookup
        if (user == null) {
            String identifier = auth.getName();
            System.out.println("GetCurrentUser - Identifier: " + identifier);
            user = userRepository.findByUsername(identifier)
                    .or(() -> userRepository.findByGoogleId(identifier))
                    .or(() -> userRepository.findByEmail(identifier))
                    .orElse(null);
        }

        if (user != null) {
            // Force re-fetch from DB to ensure we have latest data
            user = userRepository.findById(user.getId()).orElse(user);
            System.out.println("User found: " + user.getEmail() + ", Password present: "
                    + (user.getPassword() != null && !user.getPassword().isEmpty()));
            return AuthResponse.success("Lấy thông tin thành công!", user);
        }

        return AuthResponse.error("User không tồn tại!");
    }

    @org.springframework.transaction.annotation.Transactional
    public AuthResponse setPassword(String newPassword) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || auth.getPrincipal().equals("anonymousUser")) {
            return AuthResponse.error("Chưa đăng nhập!");
        }

        User user = null;

        if (auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User) {
            org.springframework.security.oauth2.core.user.OAuth2User oAuth2User = (org.springframework.security.oauth2.core.user.OAuth2User) auth
                    .getPrincipal();
            String email = oAuth2User.getAttribute("email");
            if (email != null) {
                user = userRepository.findByEmail(email).orElse(null);
            }
        }

        if (user == null) {
            String identifier = auth.getName();
            user = userRepository.findByUsername(identifier)
                    .or(() -> userRepository.findByGoogleId(identifier))
                    .or(() -> userRepository.findByEmail(identifier))
                    .orElse(null);
        }

        if (user != null) {
            System.out.println("Setting password for user: " + user.getEmail());
            user.setPassword(passwordEncoder.encode(newPassword));
            userRepository.saveAndFlush(user); // Force immediate flush and commit
            System.out.println("Password flushed/saved for: " + user.getEmail());
            return AuthResponse.success("Đã thiết lập mật khẩu thành công!", user);
        }

        return AuthResponse.error("Không tìm thấy người dùng!");
    }
}
