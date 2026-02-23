package com.sunny.repository;

import com.sunny.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    List<Review> findByProductId(Long productId);
    boolean existsByUserIdAndProductIdAndOrderId(Long userId, Long productId, Long orderId);
    Optional<Review> findByUserIdAndProductIdAndOrderId(Long userId, Long productId, Long orderId);
}
