package com.sunny.controller;

import com.sunny.dto.AdminOrderDTO;
import com.sunny.entity.Order;
import com.sunny.entity.OrderItem;
import com.sunny.entity.User;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/orders")
@RequiredArgsConstructor
@Transactional
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AdminOrderController {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final com.sunny.service.NotificationService notificationService;

    @GetMapping
    public ResponseEntity<List<AdminOrderDTO>> getAllOrders(@RequestParam(required = false) String status) {
        List<Order> orders;
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            try {
                Order.Status orderStatus = Order.Status.valueOf(status.toUpperCase());
                orders = orderRepository.findByStatusOrderByCreatedAtDesc(orderStatus);
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().build();
            }
        } else {
            orders = orderRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
        }
        return ResponseEntity.ok(orders.stream().map(this::mapToDTO).collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdminOrderDTO> getOrderById(@PathVariable Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại"));
        return ResponseEntity.ok(mapToDTO(order));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại"));
        
        // Prevent changing status of cancelled orders
        if (order.getStatus() == Order.Status.CANCELLED) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Không thể thay đổi trạng thái của đơn hàng đã hủy!"));
        }
        
        String statusStr = statusUpdate.get("status");
        order.setStatus(Order.Status.valueOf(statusStr));
        
        if (statusUpdate.containsKey("paymentStatus")) {
            order.setPaymentStatus(Order.PaymentStatus.valueOf(statusUpdate.get("paymentStatus")));
        }
        
        orderRepository.save(order);
        
        notificationService.createNotificationForAdmins(
            "Cập nhật đơn hàng",
            "Đơn hàng #" + order.getOrderNumber() + " vừa được đổi trạng thái sang: " + order.getStatus().name(),
            "ORDER_STATUS",
            "/admin/orders"
        );

        notificationService.createNotification(
            order.getUser(),
            "Cập nhật đơn hàng",
            "Đơn hàng #" + order.getOrderNumber() + " " + getStatusLabel(order.getStatus()).toLowerCase() + ".",
            "ORDER_STATUS",
            "/account/orders"
        );
        
        return ResponseEntity.ok(mapToDTO(order));
    }

    @PutMapping("/{id}/assign")
    public ResponseEntity<?> assignStaff(@PathVariable Long id, @RequestBody Map<String, Long> assignRequest) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại"));
        
        Long staffId = assignRequest.get("staffId");
        if (staffId != null) {
            User staff = userRepository.findById(staffId)
                    .orElseThrow(() -> new RuntimeException("Nhân viên không tồn tại"));
            if (staff.getRole() != User.Role.STAFF) {
                throw new RuntimeException("Người dùng được chọn không phải nhân viên");
            }
            order.setAssignedStaff(staff);
        } else {
            order.setAssignedStaff(null);
        }
        
        orderRepository.save(order);

        notificationService.createNotificationForAdmins(
            "Phân công đơn hàng",
            "Đơn hàng #" + order.getOrderNumber() + " vừa được phân công cho: " + (order.getAssignedStaff() != null ? order.getAssignedStaff().getFirstName() : "Không có"),
            "ORDER_ASSIGN",
            "/admin/orders"
        );

        if (order.getAssignedStaff() != null) {
            notificationService.createNotification(
                order.getAssignedStaff(),
                "Đơn hàng được phân công",
                "Bạn vừa được phân công xử lý đơn hàng #" + order.getOrderNumber(),
                "ORDER_ASSIGN",
                "/staff/orders"
            );
        }

        return ResponseEntity.ok(mapToDTO(order));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateOrder(@PathVariable Long id, @RequestBody AdminOrderDTO dto) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Đơn hàng không tồn tại"));
        
        // Update important info
        order.setShippingFee(dto.getShippingFee());
        order.setDiscountAmount(dto.getDiscountAmount());
        order.setTotalAmount(dto.getTotalAmount());
        order.setShippingAddressText(dto.getShippingAddressText());
        order.setShippingName(dto.getShippingName());
        order.setShippingPhone(dto.getShippingPhone());
        order.setPaymentMethod(Order.PaymentMethod.valueOf(dto.getPaymentMethod()));
        order.setNote(dto.getNote());
        
        orderRepository.save(order);
        return ResponseEntity.ok(mapToDTO(order));
    }

    private AdminOrderDTO mapToDTO(Order order) {
        AdminOrderDTO dto = new AdminOrderDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setUserId(order.getUser().getId());
        dto.setCustomerName(order.getUser().getFirstName() + " " + order.getUser().getLastName());
        dto.setCustomerUsername(order.getUser().getUsername());
        dto.setCustomerEmail(order.getUser().getEmail());
        dto.setSubtotal(order.getSubtotal());
        dto.setShippingFee(order.getShippingFee());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus().name());
        dto.setPaymentStatus(order.getPaymentStatus().name());
        dto.setPaymentMethod(order.getPaymentMethod().name());
        dto.setShippingAddressText(order.getShippingAddressText());
        dto.setShippingName(order.getShippingName());
        dto.setShippingPhone(order.getShippingPhone());
        dto.setNote(order.getNote());
        dto.setCancelReason(order.getCancelReason());
        dto.setCreatedAt(order.getCreatedAt());
        
        if (order.getAssignedStaff() != null) {
            dto.setAssignedStaffId(order.getAssignedStaff().getId());
            dto.setAssignedStaffName(order.getAssignedStaff().getFirstName() + " " + order.getAssignedStaff().getLastName());
        }
        
        dto.setItems(order.getItems().stream().map(this::mapToItemDTO).collect(Collectors.toList()));
        
        return dto;
    }

    private AdminOrderDTO.AdminOrderItemDTO mapToItemDTO(OrderItem item) {
        return AdminOrderDTO.AdminOrderItemDTO.builder()
                .id(item.getId())
                .productId(item.getProduct() != null ? item.getProduct().getId() : null)
                .productVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null)
                .productName(item.getProductName())
                .productSku(item.getProductSku())
                .size(item.getSize())
                .color(item.getColor())
                .quantity(item.getQuantity())
                .price(item.getPrice())
                .totalPrice(item.getTotalPrice())
                .build();
    }

    private String getStatusLabel(Order.Status status) {
        switch (status) {
            case PENDING: return "Đang chờ xác nhận";
            case PROCESSING: return "Chờ lấy hàng";
            case SHIPPING: return "Đang được giao";
            case DELIVERED: return "Đã hoàn thành";
            case CANCELLED: return "Đã bị hủy";
            case RETURNED: return "Đã trả hàng";
            default: return status.name();
        }
    }
}
