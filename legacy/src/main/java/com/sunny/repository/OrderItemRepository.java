package com.sunny.repository;

import com.sunny.entity.OrderItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("SELECT COUNT(oi) FROM OrderItem oi WHERE oi.product.id = :productId OR oi.productVariant.product.id = :productId")
    long countByProductId(@Param("productId") Long productId);

    @Query("SELECT COUNT(oi) FROM OrderItem oi WHERE oi.productVariant.id = :variantId")
    long countByProductVariantId(@Param("variantId") Long variantId);
}
