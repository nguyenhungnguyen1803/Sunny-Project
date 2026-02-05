package com.sunny.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/**
 * Utility class to generate BCrypt hashed passwords for database initialization
 * Run this class to get hashed passwords for your SQL script
 */
public class PasswordHashGenerator {
    
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        String plainPassword = "sunny123";
        String hashedPassword = encoder.encode(plainPassword);
        
        System.out.println("=== BCrypt Password Hash Generator ===");
        System.out.println("Plain text password: " + plainPassword);
        System.out.println("Hashed password: " + hashedPassword);
        System.out.println("\nUpdate your SQL script with:");
        System.out.println("('admin','admin@example.com','" + hashedPassword + "','Admin','User','ADMIN','LOCAL'),");
    }
}
