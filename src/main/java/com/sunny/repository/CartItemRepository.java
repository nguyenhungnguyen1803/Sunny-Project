package com.sunny.repository;

import com.sunny.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
    List<CartItem> findByUserId(Long userId);
    void deleteByUserId(Long userId);
    void deleteByUserIdAndIdIn(Long userId, List<Long> ids);
    java.util.Optional<CartItem> findByUserIdAndProductIdAndProductVariantId(Long userId, Long productId, Long productVariantId);
    java.util.Optional<CartItem> findByUserIdAndProductIdAndProductVariantIsNull(Long userId, Long productId);
}
