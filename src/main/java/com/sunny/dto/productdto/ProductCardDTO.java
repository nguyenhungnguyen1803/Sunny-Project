package com.sunny.dto.productdto;

import java.math.BigDecimal;

public record ProductCardDTO(
        Long id,
        String name,
        String slug,
        BigDecimal price,
        BigDecimal salePrice,
        String imageUrl,
        Long categoryId,
        String categoryName,
        java.util.List<Long> categoryIds,
        java.util.List<String> categoryNames,
        Boolean isFeatured,
        Boolean isNew,
        java.time.LocalDateTime createdAt
) {}
