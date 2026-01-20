package com.sunny.dto;

import com.sunny.entity.User;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {
    private String message;
    private boolean success;
    private UserData user;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserData {
        private Long id;
        private String username;
        private String email;
        private String firstName;
        private String lastName;
        private String phone;
        private String avatarUrl;
        private String role;
        private boolean hasPassword;
    }

    public static AuthResponse success(String message, User user) {
        boolean hasPassword = user.getPassword() != null && !user.getPassword().trim().isEmpty();
        System.out.println("Building AuthResponse for " + user.getEmail() + ", hasPassword: " + hasPassword);
        
        UserData userData = new UserData(
            user.getId(),
            user.getUsername(),
            user.getEmail(),
            user.getFirstName(),
            user.getLastName(),
            user.getPhone(),
            user.getAvatarUrl(),
            user.getRole() != null ? user.getRole().name() : null,
            hasPassword
        );
        return new AuthResponse(message, true, userData);
    }

    public static AuthResponse error(String message) {
        return new AuthResponse(message, false, null);
    }
}
