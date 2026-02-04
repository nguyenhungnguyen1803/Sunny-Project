package com.sunny.controller;

import com.sunny.service.VoucherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/vouchers")
@RequiredArgsConstructor
public class VoucherController {

    private final VoucherService voucherService;

    @PostMapping("/apply")
    public ResponseEntity<?> applyVoucher(@RequestBody Map<String, Object> request) {
        String code = (String) request.get("code");
        BigDecimal amount = new BigDecimal(request.get("amount").toString());

        Long userId = null;
        try {
            org.springframework.security.core.Authentication authentication = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated() && !authentication.getPrincipal().equals("anonymousUser")) {
                if (authentication.getPrincipal() instanceof com.sunny.security.CustomUserDetails) {
                    userId = ((com.sunny.security.CustomUserDetails) authentication.getPrincipal()).getId();
                }
            }
        } catch (Exception e) {
            // Ignore error if user is not authenticated or context is invalid
        }

        try {
            BigDecimal discount = voucherService.calculateDiscount(code, amount, userId);
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("discountAmount", discount);
            response.put("code", code);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
