package com.sunny.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.sunny.dto.CreateReturnRequestDTO;
import com.sunny.dto.ReturnRequestDTO;
import com.sunny.entity.*;
import com.sunny.repository.*;
import com.sunny.service.NotificationService;
import com.sunny.service.ReturnRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReturnRequestServiceImpl implements ReturnRequestService {

    private final ReturnRequestRepository returnRequestRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    private static final ObjectMapper objectMapper = new ObjectMapper();

    @Override
    @Transactional
    public ReturnRequestDTO createReturnRequest(Long userId, CreateReturnRequestDTO request) {
        // Tìm order
        Order order = orderRepository.findById(request.getOrderId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        // Kiểm tra quyền sở hữu
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền thực hiện thao tác này!");
        }

        // Chỉ đơn hàng DELIVERED mới được trả hàng
        if (order.getStatus() != Order.Status.DELIVERED) {
            throw new RuntimeException("Chỉ có thể yêu cầu trả hàng cho đơn hàng đã giao!");
        }

        // Kiểm tra thời hạn 24h kể từ khi delivered (updatedAt)
        LocalDateTime deliveredAt = order.getUpdatedAt();
        if (deliveredAt != null) {
            long hoursElapsed = ChronoUnit.HOURS.between(deliveredAt, LocalDateTime.now());
            if (hoursElapsed >= 24) {
                throw new RuntimeException("Đã quá thời hạn 24 giờ để yêu cầu trả hàng!");
            }
        }

        // Kiểm tra đã có yêu cầu trả hàng chưa
        if (returnRequestRepository.existsByOrderId(request.getOrderId())) {
            throw new RuntimeException("Đơn hàng này đã có yêu cầu trả hàng/hoàn tiền trước đó!");
        }

        // Kiểm tra lý do
        if (request.getReason() == null || request.getReason().trim().isEmpty()) {
            throw new RuntimeException("Vui lòng chọn lý do trả hàng!");
        }

        if ("Khác".equals(request.getReason())) {
            if (request.getCustomReason() == null || request.getCustomReason().trim().isEmpty()) {
                throw new RuntimeException("Vui lòng nhập lý do cụ thể!");
            }
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng!"));

        // Serialize image URLs thành JSON
        String imageUrlsJson = "[]";
        if (request.getImageUrls() != null && !request.getImageUrls().isEmpty()) {
            try {
                imageUrlsJson = objectMapper.writeValueAsString(request.getImageUrls());
            } catch (JsonProcessingException e) {
                imageUrlsJson = String.join(",", request.getImageUrls());
            }
        }

        ReturnRequest returnRequest = new ReturnRequest();
        returnRequest.setOrder(order);
        returnRequest.setUser(user);
        returnRequest.setReason(request.getReason());
        returnRequest.setCustomReason(request.getCustomReason());
        returnRequest.setImageUrls(imageUrlsJson);
        returnRequest.setStatus(ReturnRequest.ReturnStatus.PENDING);

        returnRequest = returnRequestRepository.save(returnRequest);

        // Thông báo cho admin
        String displayReason = "Khác".equals(request.getReason()) && request.getCustomReason() != null
                ? request.getCustomReason()
                : request.getReason();

        notificationService.createNotificationForAdmins(
                "Yêu cầu trả hàng mới",
                "Khách hàng " + user.getFirstName() + " " + user.getLastName()
                        + " yêu cầu trả hàng đơn #" + order.getOrderNumber()
                        + ". Lý do: " + displayReason,
                "RETURN_REQUEST",
                "/admin/orders"
        );

        return toDTO(returnRequest);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReturnRequestDTO> getMyReturnRequests(Long userId) {
        return returnRequestRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ReturnRequestDTO getReturnRequestByOrderId(Long orderId, Long userId) {
        ReturnRequest rr = returnRequestRepository.findByOrderId(orderId).orElse(null);
        if (rr == null) return null;
        if (!rr.getUser().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền xem yêu cầu này!");
        }
        return toDTO(rr);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ReturnRequestDTO> getAllReturnRequests() {
        return returnRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public ReturnRequestDTO approveReturnRequest(Long requestId, Long adminId, String adminNote) {
        ReturnRequest rr = returnRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy yêu cầu trả hàng!"));
        if (rr.getStatus() != ReturnRequest.ReturnStatus.PENDING) {
            throw new RuntimeException("Yêu cầu này đã được xử lý!");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin!"));

        rr.setStatus(ReturnRequest.ReturnStatus.APPROVED);
        rr.setAdminNote(adminNote);
        rr.setReviewedBy(admin);
        rr.setReviewedAt(LocalDateTime.now());
        rr = returnRequestRepository.save(rr);

        // Thông báo cho khách
        notificationService.createNotification(
                rr.getUser(),
                "Yêu cầu trả hàng được duyệt",
                "Yêu cầu trả hàng của đơn #" + rr.getOrder().getOrderNumber() + " đã được admin duyệt. Vui lòng hoàn trả hàng theo hướng dẫn.",
                "RETURN_APPROVED",
                "/account/orders"
        );

        return toDTO(rr);
    }

    @Override
    @Transactional
    public ReturnRequestDTO rejectReturnRequest(Long requestId, Long adminId, String adminNote) {
        ReturnRequest rr = returnRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy yêu cầu trả hàng!"));
        if (rr.getStatus() != ReturnRequest.ReturnStatus.PENDING) {
            throw new RuntimeException("Yêu cầu này đã được xử lý!");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin!"));

        rr.setStatus(ReturnRequest.ReturnStatus.REJECTED);
        rr.setAdminNote(adminNote);
        rr.setReviewedBy(admin);
        rr.setReviewedAt(LocalDateTime.now());
        rr = returnRequestRepository.save(rr);

        // Thông báo cho khách
        notificationService.createNotification(
                rr.getUser(),
                "Yêu cầu trả hàng bị từ chối",
                "Yêu cầu trả hàng của đơn #" + rr.getOrder().getOrderNumber() + " đã bị từ chối. Lý do: " + (adminNote != null ? adminNote : "Không đủ điều kiện"),
                "RETURN_REJECTED",
                "/account/orders"
        );

        return toDTO(rr);
    }

    @Override
    @Transactional
    public ReturnRequestDTO completeReturnRequest(Long requestId, Long adminId) {
        ReturnRequest rr = returnRequestRepository.findById(requestId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy yêu cầu trả hàng!"));
        if (rr.getStatus() != ReturnRequest.ReturnStatus.APPROVED) {
            throw new RuntimeException("Chỉ có thể hoàn thành yêu cầu đã được duyệt!");
        }

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy admin!"));

        rr.setStatus(ReturnRequest.ReturnStatus.COMPLETED);
        rr.setReviewedBy(admin);
        rr.setReviewedAt(LocalDateTime.now());

        // Cập nhật trạng thái đơn hàng -> RETURNED
        Order order = rr.getOrder();
        order.setStatus(Order.Status.RETURNED);
        order.setPaymentStatus(Order.PaymentStatus.REFUNDED);
        orderRepository.save(order);

        rr = returnRequestRepository.save(rr);

        // Thông báo cho khách
        notificationService.createNotification(
                rr.getUser(),
                "Hoàn tiền thành công",
                "Yêu cầu trả hàng/hoàn tiền của đơn #" + order.getOrderNumber() + " đã hoàn tất. Tiền sẽ được hoàn về tài khoản của bạn trong 3-5 ngày làm việc.",
                "RETURN_COMPLETED",
                "/account/orders"
        );

        return toDTO(rr);
    }

    private ReturnRequestDTO toDTO(ReturnRequest rr) {
        ReturnRequestDTO dto = new ReturnRequestDTO();
        dto.setId(rr.getId());
        dto.setOrderId(rr.getOrder().getId());
        dto.setOrderNumber(rr.getOrder().getOrderNumber());
        dto.setUserId(rr.getUser().getId());
        dto.setCustomerName(rr.getUser().getFirstName() + " " + rr.getUser().getLastName());
        dto.setReason(rr.getReason());
        dto.setCustomReason(rr.getCustomReason());
        dto.setStatus(rr.getStatus().name());
        dto.setAdminNote(rr.getAdminNote());
        dto.setCreatedAt(rr.getCreatedAt());
        dto.setReviewedAt(rr.getReviewedAt());

        if (rr.getReviewedBy() != null) {
            dto.setReviewedByName(rr.getReviewedBy().getFirstName() + " " + rr.getReviewedBy().getLastName());
        }

        // Deserialize image URLs
        if (rr.getImageUrls() != null && !rr.getImageUrls().isEmpty()) {
            try {
                List<String> urls = objectMapper.readValue(rr.getImageUrls(),
                        objectMapper.getTypeFactory().constructCollectionType(List.class, String.class));
                dto.setImageUrls(urls);
            } catch (Exception e) {
                dto.setImageUrls(Arrays.asList(rr.getImageUrls().split(",")));
            }
        }

        return dto;
    }
}
