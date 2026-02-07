package com.sunny.dto.productdto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;

import java.math.BigDecimal;

public record CreateProductRequest(
                @NotBlank(message = "Tên sản phẩm không được để trống") String name,

                @NotBlank(message = "SKU không được để trống") String sku,

                @NotNull(message = "Giá không được để trống") @Positive(message = "Giá phải lớn hơn 0") BigDecimal price,

                BigDecimal salePrice,

                @NotNull(message = "Số lượng tồn kho không được để trống") @PositiveOrZero(message = "Số lượng tồn kho phải >= 0") Integer stockQuantity,

                Long categoryId,
                java.util.List<Long> categoryIds,

                String description,
                String materialAndCare,
                String sizeGuide,
                String shortDescription,
                String brand,
                java.util.List<String> imageUrls,

                @PositiveOrZero(message = "Mức tồn kho tối thiểu phải >= 0") Integer minStockLevel,

                @Positive(message = "Khối lượng phải lớn hơn 0") BigDecimal weight,

                String dimensions,

                java.util.List<ProductVariantDTO> variants,

                Boolean isActive,
                Boolean isFeatured,
                Boolean isNew) {
}
