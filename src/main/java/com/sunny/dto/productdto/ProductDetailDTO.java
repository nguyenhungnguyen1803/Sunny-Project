package com.sunny.dto.productdto;

import java.math.BigDecimal;
import java.util.List;

public record ProductDetailDTO(
                Long id,
                String name,
                String slug,
                String sku,
                String description,
                String materialAndCare,
                String sizeGuide,
                String shortDescription,
                BigDecimal price,
                BigDecimal salePrice,
                String brand,
                BigDecimal weight,
                String dimensions,
                List<ProductImageDTO> images,
                List<ProductVariantDTO> variants,
                java.util.List<Long> categoryIds,
                java.util.List<String> categoryNames) {
}
