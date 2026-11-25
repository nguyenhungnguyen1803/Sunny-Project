package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO for Purchase Order Item
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PurchaseOrderItemDTO {
    private Long id;
    private Long productId;
    private Long productVariantId;
    private String productName;
    private String sku;
    private Integer quantity;
    private Integer actualQuantity;
    private String inspectionNote;
    private BigDecimal costPrice;
    private BigDecimal totalPrice;
}
