package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CartItemDTO {
    private Long id;
    private Long productId;
    private Long productVariantId;
    private String name;
    private BigDecimal price;
    private BigDecimal salePrice;
    private String size;
    private String color;
    private Integer quantity;
    private String imageUrl;
    private String productSlug;
    private Integer stockQuantity;
}
