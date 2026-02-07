package com.sunny.controller;

import com.sunny.dto.productdto.ProductCardDTO;
import com.sunny.dto.productdto.ProductDetailDTO;
import com.sunny.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ResponseEntity<List<ProductCardDTO>> getActiveProducts(
            @RequestParam(required = false) String categoryIds,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String sortBy,
            @RequestParam(required = false) String search) {
        List<Long> categoryIdList = null;
        if (categoryIds != null && !categoryIds.isEmpty()) {
            categoryIdList = Arrays.stream(categoryIds.split(","))
                    .map(Long::parseLong)
                    .collect(Collectors.toList());
        }

        // Normalize search: trim and check if empty
        String searchKeyword = (search != null && !search.trim().isEmpty()) ? search.trim() : null;

        // If no filters are provided, use the simple method
        if (categoryIdList == null && minPrice == null && maxPrice == null &&
                (sortBy == null || sortBy.isEmpty()) && searchKeyword == null) {
            return ResponseEntity.ok(productService.getAllActiveProducts());
        }

        return ResponseEntity
                .ok(productService.getFilteredProducts(categoryIdList, minPrice, maxPrice, sortBy, searchKeyword));
    }

    @GetMapping("/get-by-id/{id}")
    public ResponseEntity<ProductDetailDTO> getProductDetailById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/{slug}")
    public ResponseEntity<ProductDetailDTO> getProductDetail(@PathVariable String slug) {
        return ResponseEntity.ok(productService.getProductBySlug(slug));
    }

    @GetMapping("/{id}/related")
    public ResponseEntity<List<ProductCardDTO>> getRelatedProducts(
            @PathVariable Long id,
            @RequestParam List<Long> categoryIds,
            @RequestParam(defaultValue = "4") int limit) {
        return ResponseEntity.ok(productService.getRelatedProducts(id, categoryIds, limit));
    }
}
