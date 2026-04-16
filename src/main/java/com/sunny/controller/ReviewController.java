package com.sunny.controller;

import com.sunny.dto.ReviewRequest;
import com.sunny.dto.ReviewResponse;
import com.sunny.dto.ReviewStatusResponse;
import com.sunny.entity.User;
import com.sunny.service.AuthService;
import com.sunny.service.ReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Slf4j
public class ReviewController {

    private final ReviewService reviewService;
    private final AuthService authService;

    @PostMapping
    public ResponseEntity<?> submitReview(@RequestBody ReviewRequest request) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            log.info("Receiving review request for product: {}, order: {}", request.getProductId(), request.getOrderId());
            ReviewResponse response = reviewService.submitReview(user.getId(), request);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error submitting review: ", e);
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewResponse>> getProductReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getProductReviews(productId));
    }

    @GetMapping("/can-review/{productId}")
    public ResponseEntity<?> canReview(@PathVariable Long productId) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.ok(Map.of("canReview", false));
        }
        boolean canReview = reviewService.canUserReviewProduct(user.getId(), productId);
        return ResponseEntity.ok(Map.of("canReview", canReview));
    }

    @GetMapping("/status")
    public ResponseEntity<?> getReviewStatus(
            @RequestParam Long orderId,
            @RequestParam Long productId) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.ok(ReviewStatusResponse.builder().canReview(false).build());
        }
        ReviewStatusResponse status = reviewService.getReviewStatus(user.getId(), productId, orderId);
        return ResponseEntity.ok(status);
    }
}
