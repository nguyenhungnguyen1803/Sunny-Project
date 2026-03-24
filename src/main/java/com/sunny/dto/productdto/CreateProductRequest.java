package com.sunny.dto.productdto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record CreateProductRequest(
                @NotBlank(message = "Tên sản phẩm không được để trống") String name,

                @NotBlank(message = "SKU không được để trống") String sku,

                @PositiveOrZero(message = "Giá phải >= 0") BigDecimal price,

                BigDecimal salePrice,

                @PositiveOrZero(message = "Số lượng tồn kho phải >= 0") Integer stockQuantity,

                Long categoryId,
                java.util.List<Long> categoryIds,

                String description,
                String materialAndCare,
                String sizeGuide,
                String shortDescription,
                String brand,
                java.util.List<String> imageUrls,

                @PositiveOrZero(message = "Mức tồn kho tối thiểu phải >= 0") Integer minStockLevel,

                @PositiveOrZero(message = "Khối lượng phải >= 0") BigDecimal weight,

                String dimensions,

                java.util.List<ProductVariantDTO> variants,

                Boolean isActive,
                Boolean isFeatured,
                Boolean isNew) {
}
