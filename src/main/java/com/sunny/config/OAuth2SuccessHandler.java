package com.sunny.config;

import com.sunny.entity.User;
import com.sunny.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
                                        Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");
        
        System.out.println("OAuth2 Login Success: " + email + " (" + name + ")");
        
        // Find user by email (most reliable for OAuth)
        User user = userRepository.findByEmail(email).orElse(null);
        
        if (user == null) {
            // Fallback to googleId (sub)
            String googleId = oAuth2User.getAttribute("sub");
            user = userRepository.findByGoogleId(googleId).orElse(null);
        }
        
        if (user != null) {
            System.out.println("User found in DB: " + user.getEmail() + ", Has Password: " + (user.getPassword() != null && !user.getPassword().isEmpty()));
            
            // Store user in session
            HttpSession session = request.getSession();
            session.setAttribute("user", user);
            
            // Redirect logic based on registration status
            if (user.getPassword() == null || user.getPassword().isEmpty()) {
                System.out.println("Redirecting to /complete-registration (No password found)");
                getRedirectStrategy().sendRedirect(request, response, "http://localhost:5173/complete-registration");
            } else {
                System.out.println("Redirecting to /oauth/callback (Password found)");
                getRedirectStrategy().sendRedirect(request, response, "http://localhost:5173/oauth/callback");
            }
        } else {
            System.out.println("User NOT found in DB after OAuth success!");
            getRedirectStrategy().sendRedirect(request, response, "http://localhost:5173/login?error=user_not_found");
        }
    }
}
