package com.sunny.service.impl;

import com.sunny.dto.ReviewRequest;
import com.sunny.dto.ReviewResponse;
import com.sunny.entity.*;
import com.sunny.repository.*;
import com.sunny.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    @Override
    @Transactional
    public ReviewResponse submitReview(Long userId, ReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại"));

        if (!canUserReviewProduct(userId, request.getProductId())) {
            throw new RuntimeException("Bạn không thể đánh giá sản phẩm này khi chưa mua hoặc đơn hàng chưa hoàn tất.");
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        if (request.getImages() != null) {
            for (String base64Image : request.getImages()) {
                ReviewImage image = new ReviewImage();
                image.setImageUrl(base64Image);
                review.addImage(image);
            }
        }

        Review saved = reviewRepository.save(review);
        return mapToReviewResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
                .map(this::mapToReviewResponse)
                .collect(Collectors.toList());
    }

    @Override
    public boolean canUserReviewProduct(Long userId, Long productId) {
        // Check if user has a DELIVERED order with this product
        List<Order> orders = orderRepository.findByUserIdAndStatus(userId, Order.Status.DELIVERED);
        
        for (Order order : orders) {
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null && item.getProduct().getId().equals(productId)) {
                    return true;
                }
            }
        }
        return false;
    }

    private ReviewResponse mapToReviewResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .userName(review.getUser().getFirstName() + " " + review.getUser().getLastName())
                .userAvatar(review.getUser().getAvatarUrl())
                .rating(review.getRating())
                .comment(review.getComment())
                .images(review.getImages().stream().map(ReviewImage::getImageUrl).collect(Collectors.toList()))
                .createdAt(review.getCreatedAt())
                .build();
    }
}
