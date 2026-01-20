package com.sunny.controller;

import com.sunny.repository.OrderRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalUsers = userRepository.count();
        
        // Simple revenue calculation
        Double revenue = orderRepository.findAll().stream()
                .map(order -> order.getTotalAmount().doubleValue())
                .reduce(0.0, Double::sum);

        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalUsers", totalUsers);
        stats.put("totalRevenue", revenue);
        
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/dashboard/revenue-chart")
    public ResponseEntity<Map<String, Object>> getRevenueChartData() {
        Map<String, Object> data = new HashMap<>();
        
        String[] months = {"Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"};
        Double[] revenueData = {12000000.0, 19000000.0, 15000000.0, 25000000.0, 22000000.0, 30000000.0, 35000000.0, 28000000.0, 42000000.0, 38000000.0, 50000000.0, 65000000.0};
        
        data.put("labels", months);
        data.put("data", revenueData);
        
        return ResponseEntity.ok(data);
    }
}
