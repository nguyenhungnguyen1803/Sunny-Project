package com.sunny.controller;

import com.sunny.dto.OrderDetailDTO;
import com.sunny.dto.OrderItemDTO;
import com.sunny.entity.Order;
import com.sunny.entity.OrderItem;
import com.sunny.repository.OrderRepository;
import com.sunny.service.SystemConfigService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/public")
@RequiredArgsConstructor
public class PublicController {

    private final SystemConfigService systemConfigService;
    private final OrderRepository orderRepository;

    /**
     * GET /api/public/system-config
     * Returns public (non-sensitive) system configurations
     */
    @GetMapping("/system-config")
    public ResponseEntity<Map<String, Map<String, String>>> getPublicConfigs() {
        Map<String, Map<String, String>> allConfigs = systemConfigService.getAllConfigsGrouped();
        Map<String, Map<String, String>> publicConfigs = new HashMap<>();

        // Groups to include in public API
        Set<String> publicGroups = Set.of("store", "shipping", "seo", "maintenance");

        for (String group : publicGroups) {
            if (allConfigs.containsKey(group)) {
                Map<String, String> groupData = new HashMap<>(allConfigs.get(group));

                // Filter out sensitive keys within groups if necessary
                if ("maintenance".equals(group)) {
                    groupData.remove("allowedIPs"); // Hide allowed IPs from public
                }

                publicConfigs.put(group, groupData);
            }
        }

        return ResponseEntity.ok(publicConfigs);
    }

    /**
     * GET /api/public/orders/{orderNumber}
     * Public order tracking - no authentication required
     * Masks sensitive info (partial phone number)
     */
    @GetMapping("/orders/{orderNumber}")
    @Transactional(readOnly = true)
    public ResponseEntity<Map<String, Object>> trackOrder(@PathVariable String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber).orElse(null);

        if (order == null) {
            return ResponseEntity.status(404)
                    .body(Map.of("success", false, "message", "Không tìm thấy đơn hàng với mã: " + orderNumber));
        }

        OrderDetailDTO dto = convertToPublicOrderDetailDTO(order);

        return ResponseEntity.ok(Map.of("success", true, "order", dto));
    }

    private OrderDetailDTO convertToPublicOrderDetailDTO(Order order) {
        OrderDetailDTO dto = new OrderDetailDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setSubtotal(order.getSubtotal());
        dto.setShippingFee(order.getShippingFee());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus().name());
        dto.setPaymentStatus(order.getPaymentStatus().name());
        dto.setPaymentMethod(order.getPaymentMethod().name());
        dto.setShippingAddressText(order.getShippingAddressText());
        dto.setShippingName(order.getShippingName());
        // Mask phone: show last 3 digits only e.g. "******789"
        String phone = order.getShippingPhone();
        if (phone != null && phone.length() > 3) {
            dto.setShippingPhone("*".repeat(phone.length() - 3) + phone.substring(phone.length() - 3));
        } else {
            dto.setShippingPhone(phone);
        }
        dto.setNote(order.getNote());
        dto.setCancelReason(order.getCancelReason());
        dto.setCreatedAt(order.getCreatedAt());

        if (order.getItems() != null) {
            List<OrderItemDTO> items = order.getItems().stream()
                    .map(this::convertToOrderItemDTO)
                    .collect(Collectors.toList());
            dto.setItems(items);
        }

        return dto;
    }

    private OrderItemDTO convertToOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(item.getId());
        if (item.getProduct() != null) {
            dto.setProductId(item.getProduct().getId());
            if (item.getProduct().getImages() != null && !item.getProduct().getImages().isEmpty()) {
                item.getProduct().getImages().stream()
                        .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                        .findFirst()
                        .ifPresentOrElse(
                            img -> dto.setImageUrl(img.getImageUrl()),
                            () -> dto.setImageUrl(item.getProduct().getImages().iterator().next().getImageUrl())
                        );
            }
        }
        dto.setProductName(item.getProductName());
        dto.setProductSku(item.getProductSku());
        dto.setSize(item.getSize());
        dto.setColor(item.getColor());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPrice());
        dto.setTotalPrice(item.getTotalPrice());
        return dto;
    }
}
