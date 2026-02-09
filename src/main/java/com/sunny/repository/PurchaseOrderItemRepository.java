package com.sunny.repository;

import com.sunny.entity.PurchaseOrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PurchaseOrderItemRepository extends JpaRepository<PurchaseOrderItem, Long> {
    
    /**
     * Find all items by purchase order ID
     */
    List<PurchaseOrderItem> findByPurchaseOrderId(Long purchaseOrderId);
    
    /**
     * Find all items by product ID
     */
    List<PurchaseOrderItem> findByProductId(Long productId);
    
    /**
     * Delete all items by purchase order ID
     */
    void deleteByPurchaseOrderId(Long purchaseOrderId);
}
