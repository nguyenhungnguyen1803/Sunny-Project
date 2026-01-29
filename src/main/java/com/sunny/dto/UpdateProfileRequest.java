package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {
    private String fullName; // For backward compatibility
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String avatarUrl; // For avatar upload (base64 or URL)
}
