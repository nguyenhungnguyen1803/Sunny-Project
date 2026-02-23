package com.sunny.service;

import com.sunny.dto.ReviewRequest;
import com.sunny.dto.ReviewResponse;
import com.sunny.dto.ReviewStatusResponse;

import java.util.List;

public interface ReviewService {
    ReviewResponse submitReview(Long userId, ReviewRequest request);
    List<ReviewResponse> getProductReviews(Long productId);
    boolean canUserReviewProduct(Long userId, Long productId);
    ReviewStatusResponse getReviewStatus(Long userId, Long productId, Long orderId);
}
