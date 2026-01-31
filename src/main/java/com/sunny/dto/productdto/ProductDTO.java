package com.sunny.dto.productdto;

import com.sunny.entity.Product;

import java.math.BigDecimal;

public record ProductDTO(
                Long id,
                String name,
                String slug,
                BigDecimal price,
                String imageUrl,
                String description) {
        public static ProductDTO fromEntity(Product product) {
                String image = product.getImages().stream()
                                .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                                .findFirst()
                                .map(img -> img.getImageUrl())
                                .orElse(product.getImages().stream().findFirst().map(img -> img.getImageUrl())
                                                .orElse(null));

                return new ProductDTO(
                                product.getId(),
                                product.getName(),
                                product.getSlug(),
                                product.getPrice(),
                                image,
                                product.getDescription());
        }
}
