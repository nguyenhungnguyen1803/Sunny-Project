package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * Request DTO for creating/updating Purchase Order
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreatePurchaseOrderRequest {
    private Long supplierId;
    private LocalDate orderDate;
    private LocalDate expectedDeliveryDate;
    private BigDecimal taxAmount;
    private BigDecimal shippingFee;
    private String notes;
    private List<PurchaseOrderItemRequest> items;
    
    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PurchaseOrderItemRequest {
        private Long productId;
        private Long productVariantId;
        private Integer quantity;
        private BigDecimal costPrice;
    }
}
