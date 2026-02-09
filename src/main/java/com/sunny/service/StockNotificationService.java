package com.sunny.service;

import com.sunny.entity.Product;
import com.sunny.entity.ProductVariant;
import com.sunny.entity.StockNotification;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.ProductVariantRepository;
import com.sunny.repository.StockNotificationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class StockNotificationService {

    private final StockNotificationRepository notificationRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final EmailService emailService;

    @Transactional
    public void registerNotification(String email, Long productId, Long variantId) {
        // Check if already registered
        List<StockNotification> existing = notificationRepository.findByEmailAndProductIdAndVariantIdAndStatus(
                email, productId, variantId, StockNotification.NotificationStatus.PENDING);
        
        if (existing.isEmpty()) {
            StockNotification notification = StockNotification.builder()
                    .email(email)
                    .productId(productId)
                    .variantId(variantId)
                    .status(StockNotification.NotificationStatus.PENDING)
                    .build();
            notificationRepository.save(notification);
            log.info("Registered stock notification for email: {} on product: {}, variant: {}", email, productId, variantId);
        }
    }

    @Transactional
    public void processStockUpdate(Long productId, Long variantId) {
        List<StockNotification> notifications;
        String productName;
        
        if (variantId != null) {
            notifications = notificationRepository.findByVariantIdAndStatus(variantId, StockNotification.NotificationStatus.PENDING);
            ProductVariant variant = variantRepository.findById(variantId).orElse(null);
            productName = (variant != null) ? variant.getProduct().getName() + " - " + variant.getName() : "Product variant";
        } else {
            notifications = notificationRepository.findByProductIdAndStatus(productId, StockNotification.NotificationStatus.PENDING);
            Product product = productRepository.findById(productId).orElse(null);
            productName = (product != null) ? product.getName() : "Product";
        }

        if (notifications.isEmpty()) {
            return;
        }

        log.info("Sending stock notifications for {}. Count: {}", productName, notifications.size());

        for (StockNotification notification : notifications) {
            try {
                sendNotificationEmail(notification.getEmail(), productName);
                notification.setStatus(StockNotification.NotificationStatus.NOTIFIED);
            } catch (Exception e) {
                log.error("Failed to send stock notification to {}: {}", notification.getEmail(), e.getMessage());
            }
        }
        notificationRepository.saveAll(notifications);
    }

    private void sendNotificationEmail(String to, String productName) {
        // We'll add a specific method to EmailService or use a generic one
        // For now, let's assume we'll add sendStockNotification to EmailService
        emailService.sendOrderStatusUpdate(to, "Khách hàng", "STOCK", "Sản phẩm đã có hàng", 
            "Sản phẩm '" + productName + "' bạn quan tâm hiện đã có hàng. Hãy ghé thăm Sunny E-Commerce để mua ngay nhé!");
    }
}
