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

    // --- ORDER MANAGEMENT (STAFF) ---

    @GetMapping("/orders")
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderRepository.findAll());
    }

    @PatchMapping("/orders/{id}/status")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> statusUpdate) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        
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
