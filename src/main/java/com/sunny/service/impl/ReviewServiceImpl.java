package com.sunny.service.impl;

import com.sunny.dto.ReviewRequest;
import com.sunny.dto.ReviewResponse;
import com.sunny.dto.ReviewStatusResponse;
import com.sunny.entity.*;
import com.sunny.repository.*;
import com.sunny.service.ReviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final com.sunny.service.NotificationService notificationService;

    @Override
    @Transactional
    public ReviewResponse submitReview(Long userId, ReviewRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại"));

        // Kiểm tra orderId hợp lệ
        if (request.getOrderId() == null) {
            throw new RuntimeException("Thiếu thông tin đơn hàng để đánh giá.");
        }

        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại"));

        // Kiểm tra đơn hàng có thuộc user không và trạng thái DELIVERED
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Đơn hàng không thuộc về bạn.");
        }
        if (order.getStatus() != Order.Status.DELIVERED) {
            throw new RuntimeException("Chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã giao.");
        }

        // Kiểm tra sản phẩm có trong đơn không
        boolean productInOrder = order.getItems().stream()
                .anyMatch(item -> item.getProduct() != null
                        && item.getProduct().getId().equals(request.getProductId()));
        if (!productInOrder) {
            throw new RuntimeException("Sản phẩm không có trong đơn hàng này.");
        }

        // Kiểm tra đã review sản phẩm này trong đơn này chưa
        if (reviewRepository.existsByUserIdAndProductIdAndOrderId(userId, request.getProductId(),
                request.getOrderId())) {
            throw new RuntimeException("Bạn đã đánh giá sản phẩm này cho đơn hàng này rồi.");
        }

        Review review = new Review();
        review.setUser(user);
        review.setProduct(product);
        review.setOrder(order);
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        // Lấy size/color từ OrderItem tương ứng
        order.getItems().stream()
                .filter(item -> item.getProduct() != null
                        && item.getProduct().getId().equals(request.getProductId()))
                .findFirst()
                .ifPresent(item -> {
                    review.setPurchasedSize(item.getSize());
                    review.setPurchasedColor(item.getColor());
                });

        if (request.getImages() != null) {
            log.info("Processing {} images for review", request.getImages().size());
            for (String base64Image : request.getImages()) {
                ReviewImage image = new ReviewImage();
                image.setImageUrl(base64Image);
                review.addImage(image);
            }
        }

        log.info("Saving review to database...");
        Review saved = reviewRepository.save(review);
        log.info("Review saved successfully with ID: {}", saved.getId());

        // Trigger notification
        notificationService.createNotificationForAdmins(
                "Đánh giá mới từ khách hàng",
                "Khách hàng: " + user.getFirstName() + " " + user.getLastName() +
                        " - Đánh giá " + saved.getRating() + " sao cho sản phẩm #" + product.getId(),
                "REVIEW_NEW",
                "/admin/reviews");

        return mapToReviewResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
                .filter(Review::getIsActive)
                .map(this::mapToReviewResponse)
                .collect(Collectors.toList());
    }

    @Override
    public boolean canUserReviewProduct(Long userId, Long productId) {
        // Legacy check: user có đơn DELIVERED chứa sản phẩm này không
        List<Order> orders = orderRepository.findByUserIdAndStatus(userId, Order.Status.DELIVERED);
        for (Order order : orders) {
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null && item.getProduct().getId().equals(productId)) {
                    // Có đơn hàng, kiểm tra đã review chưa
                    if (!reviewRepository.existsByUserIdAndProductIdAndOrderId(userId, productId, order.getId())) {
                        return true; // Còn đơn chưa review
                    }
                }
            }
        }
        return false;
    }

    @Override
    @Transactional(readOnly = true)
    public ReviewStatusResponse getReviewStatus(Long userId, Long productId, Long orderId) {
        // Kiểm tra đã review sản phẩm này trong đơn này chưa
        Optional<Review> existingReview = reviewRepository.findByUserIdAndProductIdAndOrderId(userId, productId,
                orderId);

        if (existingReview.isPresent()) {
            return ReviewStatusResponse.builder()
                    .canReview(false)
                    .existingReview(mapToReviewResponse(existingReview.get()))
                    .build();
        }

        // Kiểm tra đơn hàng này của user có DELIVERED và có sản phẩm không
        Order order = orderRepository.findById(orderId).orElse(null);
        if (order == null || !order.getUser().getId().equals(userId)
                || order.getStatus() != Order.Status.DELIVERED) {
            return ReviewStatusResponse.builder().canReview(false).build();
        }

        boolean productInOrder = order.getItems().stream()
                .anyMatch(item -> item.getProduct() != null
                        && item.getProduct().getId().equals(productId));

        return ReviewStatusResponse.builder()
                .canReview(productInOrder)
                .existingReview(null)
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReviewResponse> getAllReviews() {
        return reviewRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")).stream()
                .map(this::mapToReviewResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReviewResponse replyReview(Long reviewId, String reply) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Đánh giá không tồn tại"));
        review.setAdminReply(reply);
        Review saved = reviewRepository.save(review);
        return mapToReviewResponse(saved);
    }

    @Override
    @Transactional
    public ReviewResponse toggleReviewStatus(Long reviewId) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Đánh giá không tồn tại"));
        review.setIsActive(!review.getIsActive());
        Review saved = reviewRepository.save(review);
        return mapToReviewResponse(saved);
    }

    private ReviewResponse mapToReviewResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .orderId(review.getOrder() != null ? review.getOrder().getId() : null)
                .orderNumber(review.getOrder() != null ? review.getOrder().getOrderNumber() : null)
                .purchasedSize(review.getPurchasedSize())
                .purchasedColor(review.getPurchasedColor())
                .userName(review.getUser().getFirstName() + " " + review.getUser().getLastName())
                .userAvatar(review.getUser().getAvatarUrl())
                .rating(review.getRating())
                .comment(review.getComment())
                .images(review.getImages().stream().map(ReviewImage::getImageUrl).collect(Collectors.toList()))
                .createdAt(review.getCreatedAt())
                .adminReply(review.getAdminReply())
                .isActive(review.getIsActive())
                .build();
    }
}
