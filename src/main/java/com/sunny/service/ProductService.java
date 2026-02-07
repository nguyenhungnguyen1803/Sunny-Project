package com.sunny.service;

import com.sunny.dto.productdto.ProductCardDTO;
import com.sunny.dto.productdto.ProductDetailDTO;

import java.math.BigDecimal;
import java.util.List;

public interface ProductService {
    List<ProductCardDTO> getAllActiveProducts();

    List<ProductCardDTO> getFilteredProducts(List<Long> categoryIds, BigDecimal minPrice, BigDecimal maxPrice,
            String sortBy, String searchKeyword);

    ProductDetailDTO getProductBySlug(String slug);

    ProductDetailDTO getProductById(Long id);

    List<ProductCardDTO> getRelatedProducts(Long productId, List<Long> categoryIds, int limit);
}
