package com.sunny.controller;

import com.sunny.dto.ReviewDTO;
import com.sunny.dto.ReviewDetailDTO;
import com.sunny.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewDetailDTO> createReview(Authentication authentication,
            @RequestBody ReviewDTO reviewDTO) {
        if (authentication == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(reviewService.createReview(authentication.getName(), reviewDTO));
    }

    @GetMapping("/product/{productId}")
    public ResponseEntity<List<ReviewDetailDTO>> getReviews(@PathVariable Long productId) {
        return ResponseEntity.ok(reviewService.getReviewsByProductId(productId));
    }

    @GetMapping("/can-review/{productId}")
    public ResponseEntity<Map<String, Boolean>> canReview(Authentication authentication, @PathVariable Long productId) {
        if (authentication == null) {
            return ResponseEntity.ok(Map.of("canReview", false));
        }
        boolean canReview = reviewService.canReviewProduct(authentication.getName(), productId);
        return ResponseEntity.ok(Map.of("canReview", canReview));
    }
}
