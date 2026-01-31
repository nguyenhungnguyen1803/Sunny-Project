package com.sunny.dto;

import java.time.LocalDateTime;

public record UserDTO(
        Long id,
        String username,
        String email,
        String firstName,
        String lastName,
        String phone,
        String avatarUrl,
        String googleId,
        String provider,
        String role,
        Boolean isActive,
        Boolean mustChangePassword,
        LocalDateTime lastLoginAt,
        Long createdBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
}
