package com.sunny.service;

import com.sunny.entity.User;
import com.sunny.repository.UserRepository;
import com.sunny.service.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.DefaultOAuth2User;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    private final UserRepository userRepository;
    private final EmailService emailService;

    @Override
    @Transactional
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oAuth2User = super.loadUser(userRequest);

        // Extract user info from Google
        String email = oAuth2User.getAttribute("email");
        String googleId = oAuth2User.getAttribute("sub");
        String firstName = oAuth2User.getAttribute("given_name");
        String lastName = oAuth2User.getAttribute("family_name");
        String avatarUrl = oAuth2User.getAttribute("picture");

        // Find or create user
        User user = processOAuthUser(email, googleId, firstName, lastName, avatarUrl);

        // Create authorities from user's role with ROLE_ prefix
        String authority = "ROLE_" + user.getRole().name();
        Set<GrantedAuthority> authorities = Collections.singleton(new SimpleGrantedAuthority(authority));

        // Return custom OAuth2User with authorities
        return new DefaultOAuth2User(
                authorities,
                oAuth2User.getAttributes(),
                "email" // Use email as the name attribute key
        );
    }

    private User processOAuthUser(String email, String googleId, String firstName, String lastName, String avatarUrl) {
        Optional<User> userOptional = userRepository.findByEmail(email);

        User user;
        if (userOptional.isPresent()) {
            // Update existing user
            user = userOptional.get();
            System.out.println("Processing existing OAuth user: " + email + ", Current Has Password: "
                    + (user.getPassword() != null && !user.getPassword().isEmpty()));

            if (user.getGoogleId() == null) {
                user.setGoogleId(googleId);
                user.setProvider(User.AuthProvider.GOOGLE);
            }
            // Không lấy avatar từ Google nữa, sử dụng placeholder tạo từ tên
            // user.setAvatarUrl(avatarUrl);
            user.setLastLoginAt(LocalDateTime.now());
        } else {
            // Create new user from Google account
            System.out.println("Processing NEW OAuth user: " + email);
            user = new User();
            user.setEmail(email);
            user.setGoogleId(googleId);
            user.setUsername(email.split("@")[0] + "_" + System.currentTimeMillis());
            user.setFirstName(firstName != null ? firstName : "");
            user.setLastName(lastName != null ? lastName : "");
            // Không lấy avatar từ Google nữa, sử dụng placeholder tạo từ tên
            // user.setAvatarUrl(avatarUrl);
            user.setProvider(User.AuthProvider.GOOGLE);
            user.setRole(User.Role.CUSTOMER);
            user.setIsActive(true);
            user.setLastLoginAt(LocalDateTime.now());
            user.setPassword(null); // OAuth users don't need password initially

            // Send welcome email for first-time Google registration
            try {
                emailService.sendWelcomeEmail(user.getEmail(), user.getFirstName() + " " + user.getLastName());
            } catch (Exception e) {
                System.err.println("Failed to send welcome email to " + user.getEmail() + ": " + e.getMessage());
            }
        }

        System.out.println("Saving user " + user.getEmail() + " with password presence: "
                + (user.getPassword() != null && !user.getPassword().isEmpty()));
        return userRepository.save(user);
    }
}
