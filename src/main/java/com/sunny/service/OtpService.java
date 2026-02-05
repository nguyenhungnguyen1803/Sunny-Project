package com.sunny.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for managing OTP (One-Time Password) lifecycle
 * Handles OTP generation, validation, and cleanup
 */
@Service
public class OtpService {

    // In-memory cache to store OTP codes mapped by email
    // Note: This is suitable for development. For production, consider using Redis
    // or database
    private final Map<String, String> otpCache = new ConcurrentHashMap<>();

    private final Random random = new Random();

    /**
     * Generate a 6-digit OTP code for the given email
     * 
     * @param email user's email address
     * @return generated 6-digit OTP code as string
     */
    public String generateOtp(String email) {
        String otp = String.format("%06d", random.nextInt(1000000));
        otpCache.put(email, otp);

        // TODO: Add expiration logic (e.g., expire after 5 minutes)
        // This could be done using scheduled tasks or TTL-based cache like Redis

        System.out.println("Generated OTP for " + email + ": " + otp); // For debugging
        return otp;
    }

    /**
     * Validate if the provided OTP matches the one stored for the email
     * 
     * @param email user's email address
     * @param otp   OTP code to validate
     * @return true if OTP matches, false otherwise
     */
    public boolean validateOtp(String email, String otp) {
        String storedOtp = otpCache.get(email);
        return otp != null && otp.equals(storedOtp);
    }

    /**
     * Clear OTP from cache after successful use
     * 
     * @param email user's email address
     */
    public void clearOtp(String email) {
        otpCache.remove(email);
    }
}
