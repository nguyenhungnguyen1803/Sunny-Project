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
                                          @RequestParam(required = false) String status,
                                          @RequestParam(required = false, defaultValue = "false") boolean viewAll) {
        String username = authentication.getName();
        com.sunny.entity.User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Staff not found"));

        List<Order> orders;
        
        System.out.println(">>> STAFF FILTER DEBUG: User=" + username + ", Status=" + status + ", ViewAll=" + viewAll);
        
        if (viewAll) {
            // View all orders regardless of assignment
            if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
                try {
                    Order.Status orderStatus = Order.Status.valueOf(status.toUpperCase());
                    orders = orderRepository.findByStatusOrderByCreatedAtDesc(orderStatus);
                } catch (IllegalArgumentException e) {
                    return ResponseEntity.badRequest().body("Trạng thái không hợp lệ: " + status);
                }
            } else {
                orders = orderRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt"));
            }
        } else {
            // Only view orders assigned to this staff
            if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
                try {
                    Order.Status orderStatus = Order.Status.valueOf(status.toUpperCase());
                    orders = orderRepository.findByAssignedStaffIdAndStatus(staff.getId(), orderStatus);
                } catch (IllegalArgumentException e) {
                     return ResponseEntity.badRequest().body("Trạng thái không hợp lệ: " + status);
                }
            } else {
                orders = orderRepository.findByAssignedStaffId(staff.getId());
            }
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

            // Staff Info (if assigned)
            if (order.getAssignedStaff() != null) {
                dto.put("assignedStaffName", order.getAssignedStaff().getFirstName() + " " + order.getAssignedStaff().getLastName());
            }
            
            // Shipping Info
            dto.put("shippingName", order.getShippingName());
            dto.put("shippingPhone", order.getShippingPhone());
            dto.put("shippingAddressText", order.getShippingAddressText());
            
            return dto;
        }).collect(java.util.stream.Collectors.toList());

        return ResponseEntity.ok(result);
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<?> getOrderDetail(@PathVariable Long id, org.springframework.security.core.Authentication authentication) {
        String username = authentication.getName();
        // Just verify it's a valid staff
        userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Staff not found"));

        Order order = orderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
        // If it's a staff member, they can view any order detail now (as requested by "view all" filter)

        // Map to DTO including items
        Map<String, Object> dto = new java.util.HashMap<>();
        dto.put("id", order.getId());
        dto.put("orderNumber", order.getOrderNumber());
        dto.put("status", order.getStatus());
        dto.put("totalAmount", order.getTotalAmount());
        dto.put("createdAt", order.getCreatedAt());
        dto.put("paymentStatus", order.getPaymentStatus());
        dto.put("paymentMethod", order.getPaymentMethod());
        dto.put("shippingName", order.getShippingName());
        dto.put("shippingPhone", order.getShippingPhone());
        dto.put("shippingAddressText", order.getShippingAddressText());
        dto.put("note", order.getNote());
        
        if (order.getAssignedStaff() != null) {
            dto.put("assignedStaffName", order.getAssignedStaff().getFirstName() + " " + order.getAssignedStaff().getLastName());
            dto.put("assignedStaffId", order.getAssignedStaff().getId());
        }

        List<Map<String, Object>> items = order.getItems().stream().map(item -> {
            Map<String, Object> itemDto = new java.util.HashMap<>();
            itemDto.put("id", item.getId());
            itemDto.put("productName", item.getProductName());
            itemDto.put("sku", item.getProductSku());
            itemDto.put("size", item.getSize());
            itemDto.put("color", item.getColor());
            itemDto.put("quantity", item.getQuantity());
            itemDto.put("price", item.getPrice());
            itemDto.put("totalPrice", item.getTotalPrice());
            return itemDto;
        }).collect(java.util.stream.Collectors.toList());
        
        dto.put("orderItems", items);

        return ResponseEntity.ok(Map.of("success", true, "order", dto));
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
        
        // If delivered, mark payment as PAID if it was COD
        if (newStatus == Order.Status.DELIVERED && order.getPaymentMethod() == Order.PaymentMethod.COD) {
            order.setPaymentStatus(Order.PaymentStatus.PAID);
        }

        orderRepository.save(order);
        return ResponseEntity.ok(Map.of("success", true, "message", "Cập nhật trạng thái thành công", "status", newStatus));
    }

    private boolean isValidStatusTransition(Order.Status current, Order.Status next) {
        if (current == Order.Status.PENDING) return next == Order.Status.PROCESSING;
        if (current == Order.Status.PROCESSING) return next == Order.Status.SHIPPING;
        if (current == Order.Status.SHIPPING) return next == Order.Status.DELIVERED || next == Order.Status.RETURNED;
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
