package com.sunny.service.impl;

import com.sunny.dto.ReviewDTO;
import com.sunny.dto.ReviewDetailDTO;
import com.sunny.entity.*;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.ReviewRepository;
import com.sunny.repository.UserRepository;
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
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ReviewDetailDTO createReview(String username, ReviewDTO reviewDTO) {
        User user = userRepository.findByEmail(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Product product = productRepository.findById(reviewDTO.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!canReviewProduct(username, reviewDTO.getProductId())) {
            throw new RuntimeException("You can only review products that you have purchased and received.");
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setRating(reviewDTO.getRating());
        review.setComment(reviewDTO.getComment());

        if (reviewDTO.getImages() != null && !reviewDTO.getImages().isEmpty()) {
            for (String imageUrl : reviewDTO.getImages()) {
                ReviewImage image = new ReviewImage();
                image.setReview(review);
                image.setImageUrl(imageUrl);
                review.getImages().add(image);
            }
        }

        review = reviewRepository.save(review);
        return mapToDetailDTO(review);
    }

    @Override
    public List<ReviewDetailDTO> getReviewsByProductId(Long productId) {
        return reviewRepository.findByProductIdOrderByCreatedAtDesc(productId).stream()
                .map(this::mapToDetailDTO)
                .collect(Collectors.toList());
    }

    @Override
    public boolean canReviewProduct(String username, Long productId) {
        User user = userRepository.findByEmail(username).orElse(null);
        if (user == null)
            return false;

        // Find all DELIVERED orders for this user that contain this product
        // We check both OrderItem.product and OrderItem.productVariant.product
        List<Order> deliveredOrders = orderRepository.findByUserId(user.getId()).stream()
                .filter(o -> o.getStatus() == Order.Status.DELIVERED)
                .collect(Collectors.toList());

        for (Order order : deliveredOrders) {
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null && item.getProduct().getId().equals(productId)) {
                    return true;
                }
                if (item.getProductVariant() != null &&
                        item.getProductVariant().getProduct() != null &&
                        item.getProductVariant().getProduct().getId().equals(productId)) {
                    return true;
                }
            }
        }

        return false;
    }

    private ReviewDetailDTO mapToDetailDTO(Review review) {
        String fullName = (review.getUser().getFirstName() != null ? review.getUser().getFirstName() : "") + " " +
                (review.getUser().getLastName() != null ? review.getUser().getLastName() : "");

        return ReviewDetailDTO.builder()
                .id(review.getId())
                .userName(fullName.trim().isEmpty() ? "Khách hàng" : fullName.trim())
                .userAvatar(review.getUser().getAvatarUrl())
                .rating(review.getRating())
                .comment(review.getComment())
                .createdAt(review.getCreatedAt())
                .images(review.getImages().stream()
                        .map(ReviewImage::getImageUrl)
                        .collect(Collectors.toList()))
                .build();
    }
}
