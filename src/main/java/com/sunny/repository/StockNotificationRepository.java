package com.sunny.repository;

import com.sunny.entity.StockNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface StockNotificationRepository extends JpaRepository<StockNotification, Long> {
    List<StockNotification> findByProductIdAndStatus(Long productId, StockNotification.NotificationStatus status);
    List<StockNotification> findByVariantIdAndStatus(Long variantId, StockNotification.NotificationStatus status);
    List<StockNotification> findByEmailAndProductIdAndVariantIdAndStatus(String email, Long productId, Long variantId, StockNotification.NotificationStatus status);
}
