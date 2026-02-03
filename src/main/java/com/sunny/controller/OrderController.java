package com.sunny.controller;

import com.sunny.dto.CancelOrderRequest;
import com.sunny.dto.CreateOrderRequest;
import com.sunny.dto.OrderDetailDTO;
import com.sunny.entity.Order;
import com.sunny.entity.User;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.UserRepository;
import com.sunny.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class OrderController {

    private final OrderService orderService;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final com.sunny.service.NotificationService notificationService;
    private final com.sunny.service.AuthService authService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody CreateOrderRequest request) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            OrderDetailDTO order = orderService.createOrder(user.getId(), request);
            
            notificationService.createNotificationForAdmins(
                "Đơn hàng mới",
                "Có đơn hàng mới #" + order.getOrderNumber() + " từ khách hàng " + user.getFirstName() + " " + user.getLastName(),
                "ORDER_NEW",
                "/admin/orders"
            );

            notificationService.createNotification(
                user,
                "Đặt hàng thành công",
                "Đơn hàng #" + order.getOrderNumber() + " đang chờ xác nhận.",
                "ORDER_NEW",
                "/account/orders"
            );

            Map<String, Object> body = new HashMap<>();
            body.put("success", true);
            body.put("message", "Đặt hàng thành công!");
            body.put("order", order);
            if ("VNPAY".equalsIgnoreCase(request.getPaymentMethod())) {
                body.put("vnpayTransferContent", "SUNNY " + order.getOrderNumber());
                body.put("vnpayAmount", order.getTotalAmount());
            }
            return ResponseEntity.ok(body);
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Lấy thông tin chuyển khoản VNPAY để hiển thị QR: số tiền + nội dung cố định.
     * Khi quét QR, app ngân hàng tự điền số tiền và nội dung.
     */
    @GetMapping("/vnpay-qr-info")
    public ResponseEntity<Map<String, Object>> getVnpayQrInfo(
            @RequestParam String orderNumber,
            @RequestParam(required = false) java.math.BigDecimal amount) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        Order order = orderRepository.findByOrderNumber(orderNumber).orElse(null);
        if (order == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy đơn hàng!"));
        }
        if (!order.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403).body(Map.of("success", false, "message", "Bạn không có quyền xem đơn này!"));
        }
        java.math.BigDecimal displayAmount = amount != null ? amount : order.getTotalAmount();
        String content = "SUNNY " + order.getOrderNumber();
        Map<String, Object> body = new HashMap<>();
        body.put("success", true);
        body.put("amount", displayAmount);
        body.put("content", content);
        body.put("orderNumber", order.getOrderNumber());
        return ResponseEntity.ok(body);
    }
    @PutMapping("/{id}/cancel")
    public ResponseEntity<Map<String, Object>> cancelOrder(
            @PathVariable Long id,
            @RequestBody CancelOrderRequest request) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            OrderDetailDTO order = orderService.cancelOrder(user.getId(), id, request);
            
            notificationService.createNotificationForAdmins(
                "Đơn hàng bị khách hủy",
                "Đơn hàng #" + order.getOrderNumber() + " đã bị khách hàng hủy. Lý do: " + order.getCancelReason(),
                "ORDER_CANCELLED",
                "/admin/orders"
            );

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Hủy đơn hàng thành công!",
                "order", order
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
