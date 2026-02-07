package com.sunny.dto.productdto;

import java.math.BigDecimal;

public record AdminProductDTO(
                Long id,
                String name,
                String slug,
                String sku,
                BigDecimal price,
                BigDecimal salePrice,
                Integer stockQuantity,
                String imageUrl,
                java.util.List<ProductImageDTO> images,
                String status, // "In Stock" or "Out of Stock"
                Boolean isActive,
                Long categoryId,
                String categoryName,
                java.util.List<Long> categoryIds,
                java.util.List<String> categoryNames,
                String description,
                String materialAndCare,
                String sizeGuide,
                String shortDescription,
                String brand,
                Integer minStockLevel,
                BigDecimal weight,
                String dimensions,
                java.util.List<ProductVariantDTO> variants,
                Boolean isFeatured,
                Boolean isNew) {
}
