package com.sunny.dto.productdto;

public record ProductImageDTO(
        Long id,
        String imageUrl,
        Boolean isPrimary,
        Integer sortOrder
) {}
