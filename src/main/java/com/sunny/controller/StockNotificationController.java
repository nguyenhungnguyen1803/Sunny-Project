package com.sunny.controller;

import com.sunny.service.StockNotificationService;
import lombok.Data;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/stock-notifications")
@RequiredArgsConstructor
public class StockNotificationController {

    private final StockNotificationService notificationService;

    @PostMapping
    public ResponseEntity<?> registerNotification(@RequestBody NotificationRequest request) {
        notificationService.registerNotification(request.getEmail(), request.getProductId(), request.getVariantId());
        return ResponseEntity.ok().body("Đã đăng ký nhận thông báo thành công");
    }

    @Data
    public static class NotificationRequest {
        private String email;
        private Long productId;
        private Long variantId;
    }
}
