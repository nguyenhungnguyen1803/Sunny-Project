package com.sunny.dto;

import com.sunny.entity.Order;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AdminOrderDTO {
    private Long id;
    private String orderNumber;
    private Long userId;
    private String customerName;
    private String customerUsername;
    private String customerEmail;
    private BigDecimal subtotal;
    private BigDecimal shippingFee;
    private BigDecimal discountAmount;
    private BigDecimal totalAmount;
    private String status;
    private String paymentStatus;
    private String paymentMethod;
    private String shippingAddressText;
    private String shippingName;
    private String shippingPhone;
    private String note;
    private String cancelReason;
    private Long assignedStaffId;
    private String assignedStaffName;
    private LocalDateTime createdAt;
    private List<AdminOrderItemDTO> items;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class AdminOrderItemDTO {
        private Long id;
        private Long productId;
        private Long productVariantId;
        private String productName;
        private String productSku;
        private String size;
        private String color;
        private Integer quantity;
        private BigDecimal price;
        private BigDecimal totalPrice;
    }
}
