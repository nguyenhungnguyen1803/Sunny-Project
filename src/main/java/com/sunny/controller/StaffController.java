package com.sunny.controller;

import com.sunny.entity.Order;
import com.sunny.entity.Product;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/staff")
@RequiredArgsConstructor
public class StaffController {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final com.sunny.repository.UserRepository userRepository;

    // --- ORDER MANAGEMENT (STAFF) ---

    @GetMapping("/orders")
    public ResponseEntity<?> getAllOrders(org.springframework.security.core.Authentication authentication, 
                                          @RequestParam(required = false) String status) {
        String username = authentication.getName();
        com.sunny.entity.User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Staff not found"));

        List<Order> orders;
        
        // Filter logic
        System.out.println(">>> STAFF FILTER DEBUG: User=" + username + ", Status=" + status);
        
        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            try {
                Order.Status orderStatus = Order.Status.valueOf(status.toUpperCase());
                orders = orderRepository.findByAssignedStaffIdAndStatus(staff.getId(), orderStatus);
                System.out.println(">>> Filtering by status: " + orderStatus + ", Found: " + orders.size());
            } catch (IllegalArgumentException e) {
                 return ResponseEntity.badRequest().body("Trạng thái không hợp lệ: " + status);
            }
        } else {
            orders = orderRepository.findByAssignedStaffId(staff.getId());
            System.out.println(">>> Getting ALL assigned orders. Found: " + orders.size());
        }
        
        // Map to simple DTO to avoid JSON recursion errors
        List<Map<String, Object>> result = orders.stream().map(order -> {
            Map<String, Object> dto = new java.util.HashMap<>();
            dto.put("id", order.getId());
            dto.put("orderNumber", order.getOrderNumber());
            dto.put("status", order.getStatus());
            dto.put("totalAmount", order.getTotalAmount());
            dto.put("createdAt", order.getCreatedAt());
            dto.put("paymentStatus", order.getPaymentStatus());
            dto.put("paymentMethod", order.getPaymentMethod());
            
            // Customer Info
            if (order.getUser() != null) {
                dto.put("customerName", order.getUser().getFirstName() + " " + order.getUser().getLastName());
                dto.put("customerEmail", order.getUser().getEmail());
            }
            
            // Shipping Info
            dto.put("shippingName", order.getShippingName());
            dto.put("shippingPhone", order.getShippingPhone());
            dto.put("shippingAddressText", order.getShippingAddressText());
            
            return dto;
        }).collect(java.util.stream.Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate, org.springframework.security.core.Authentication authentication) {
        String username = authentication.getName();
        com.sunny.entity.User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Staff not found"));

        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // Security Check: Ensure order is assigned to this staff
        if (order.getAssignedStaff() == null || !order.getAssignedStaff().getId().equals(staff.getId())) {
             return ResponseEntity.status(403).body("Bạn không có quyền xử lý đơn hàng này (Chưa được phân công)!");
        }

        String newStatusStr = statusUpdate.get("status");
        Order.Status newStatus = Order.Status.valueOf(newStatusStr);

        // Logic check: Only allow moving forward in specific flow
        // Valid flow: PENDING -> PROCESSING -> SHIPPING -> DELIVERED
        if (!isValidStatusTransition(order.getStatus(), newStatus)) {
            return ResponseEntity.badRequest().body("Chuyển đổi trạng thái không hợp lệ!");
        }

        order.setStatus(newStatus);
        orderRepository.save(order);
        return ResponseEntity.ok(order);
    }

    private boolean isValidStatusTransition(Order.Status current, Order.Status next) {
        if (current == Order.Status.PENDING) return next == Order.Status.PROCESSING;
        if (current == Order.Status.PROCESSING) return next == Order.Status.SHIPPING;
        if (current == Order.Status.SHIPPING) return next == Order.Status.DELIVERED;
        return false; // CANCELLED, DELIVERED, RETURNED are final or handled by admin
    }

    // --- PRODUCT MANAGEMENT (RESTRICTED STAFF) ---

    @GetMapping("/products")
    public ResponseEntity<List<Product>> getProducts() {
        return ResponseEntity.ok(productRepository.findAll());
    }

    @PatchMapping("/products/{id}/stock")
    public ResponseEntity<?> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> stockUpdate) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.setStockQuantity(stockUpdate.get("stockQuantity"));
        productRepository.save(product);
        return ResponseEntity.ok(product);
    }

    @PatchMapping("/products/{id}/active")
    public ResponseEntity<?> updateActiveStatus(@PathVariable Long id, @RequestBody Map<String, Boolean> activeUpdate) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        product.setIsActive(activeUpdate.get("isActive"));
        productRepository.save(product);
        return ResponseEntity.ok(product);
    }
}
