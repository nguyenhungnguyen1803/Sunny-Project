package com.sunny.repository;

import com.sunny.entity.ProductVariant;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ProductVariantRepository extends JpaRepository<ProductVariant, Long> {
    Optional<ProductVariant> findBySku(String sku);

    @Query("SELECT v FROM ProductVariant v JOIN v.product p WHERE v.stockQuantity <= p.minStockLevel AND v.isActive = true")
    java.util.List<ProductVariant> findLowStockVariants();

    @Query("SELECT COALESCE(SUM(v.stockQuantity), 0) FROM ProductVariant v WHERE v.product.id = :productId")
    Integer sumStockByProductId(@Param("productId") Long productId);
}
