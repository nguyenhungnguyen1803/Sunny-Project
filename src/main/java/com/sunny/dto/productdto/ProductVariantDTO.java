package com.sunny.dto.productdto;

import java.math.BigDecimal;

public record ProductVariantDTO(
        Long id,
        String sku,
        String name,
        String size,
        String color,
        BigDecimal price,
        BigDecimal salePrice,
        BigDecimal costPrice,
        Integer stockQuantity
) {}
