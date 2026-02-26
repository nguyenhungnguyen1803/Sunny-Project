package com.sunny.service;

import com.sunny.dto.ReviewDTO;
import com.sunny.dto.ReviewDetailDTO;

import java.util.List;

public interface ReviewService {
    ReviewDetailDTO createReview(String username, ReviewDTO reviewDTO);

    List<ReviewDetailDTO> getReviewsByProductId(Long productId);

    boolean canReviewProduct(String username, Long productId);
}
