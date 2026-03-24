package com.sunny.service.impl;

import com.sunny.dto.productdto.ProductCardDTO;
import com.sunny.dto.productdto.ProductDetailDTO;
import com.sunny.dto.productdto.ProductImageDTO;
import com.sunny.dto.productdto.ProductVariantDTO;
import com.sunny.entity.Category;
import com.sunny.entity.Product;
import com.sunny.entity.ProductImage;
import com.sunny.repository.CategoryRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductServiceImpl implements ProductService {

        private final ProductRepository productRepository;
        private final CategoryRepository categoryRepository;

        @Override
        public List<ProductCardDTO> getAllActiveProducts() {
                return productRepository.findByIsActiveTrue().stream()
                                .map(this::mapToCardDTO)
                                .collect(Collectors.toList());
        }

        @Override
        public List<ProductCardDTO> getFilteredProducts(List<Long> categoryIds, BigDecimal minPrice,
                        BigDecimal maxPrice,
                        String sortBy, String searchKeyword) {
                // Normalize search keyword: trim whitespace, set to null if empty
                String normalizedSearch = (searchKeyword != null && !searchKeyword.trim().isEmpty())
                                ? searchKeyword.trim()
                                : null;

                // Expand category IDs to include all children
                List<Long> expandedCategoryIds = null;
                if (categoryIds != null && !categoryIds.isEmpty()) {
                        expandedCategoryIds = new java.util.ArrayList<>();
                        for (Long categoryId : categoryIds) {
                                expandedCategoryIds.addAll(getAllCategoryIds(categoryId));
                        }
                }

                List<Product> products = productRepository.findActiveProductsWithFilters(
                                expandedCategoryIds,
                                minPrice,
                                maxPrice,
                                normalizedSearch);

                // Apply sorting on products before mapping to DTOs
                if (sortBy != null && !sortBy.isEmpty()) {
                        switch (sortBy) {
                                case "newest":
                                        products.sort(Comparator.comparing(Product::getCreatedAt,
                                                        Comparator.nullsLast(Comparator.reverseOrder())));
                                        break;
                                case "price_asc":
                                        products.sort(Comparator.comparing(p -> {
                                                BigDecimal price = p.getSalePrice() != null ? p.getSalePrice()
                                                                : p.getPrice();
                                                return price != null ? price : BigDecimal.ZERO;
                                        }));
                                        break;
                                case "price_desc":
                                        products.sort(Comparator.comparing(p -> {
                                                BigDecimal price = p.getSalePrice() != null ? p.getSalePrice()
                                                                : p.getPrice();
                                                return price != null ? price : BigDecimal.ZERO;
                                        }, Comparator.reverseOrder()));
                                        break;
                                default:
                                        // Default: no sorting or keep original order
                                        break;
                        }
                }

                return products.stream()
                                .map(this::mapToCardDTO)
                                .collect(Collectors.toList());
        }

        @Override
        public ProductDetailDTO getProductBySlug(String slug) {
                Product product = productRepository.findBySlug(slug)
                                .orElseThrow(() -> new RuntimeException("Product not found with slug: " + slug));
                return mapToDetailDTO(product);
        }

        @Override
        public ProductDetailDTO getProductById(Long id) {
                Product product = productRepository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
                return mapToDetailDTO(product);
        }

        @Override
        public List<ProductCardDTO> getRelatedProducts(Long productId, List<Long> categoryIds, int limit) {
                Pageable pageable = PageRequest.of(0, limit);
                return productRepository.getRelatedProductsByCategories(productId, categoryIds, pageable).stream()
                                .map(this::mapToCardDTO)
                                .collect(Collectors.toList());
        }

        private ProductCardDTO mapToCardDTO(Product product) {
                String imageUrl = product.getImages().stream()
                                .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                                .findFirst()
                                .map(ProductImage::getImageUrl)
                                .orElse(product.getImages().stream()
                                                .findFirst()
                                                .map(ProductImage::getImageUrl)
                                                .orElse(null));

                return new ProductCardDTO(
                                product.getId(),
                                product.getName(),
                                product.getSlug(),
                                product.getPrice(),
                                product.getSalePrice(),
                                imageUrl,
                                product.getCategory() != null ? product.getCategory().getId() : null,
                                product.getCategory() != null ? product.getCategory().getName() : null,
                                product.getCategories().stream().map(com.sunny.entity.Category::getId)
                                                .collect(Collectors.toList()),
                                product.getCategories().stream().map(com.sunny.entity.Category::getName)
                                                .collect(Collectors.toList()),
                                product.getIsFeatured(),
                                product.getIsNew(),
                                product.getCreatedAt());
        }

        private ProductDetailDTO mapToDetailDTO(Product product) {
                List<ProductImageDTO> imageDTOs = product.getImages().stream()
                                .sorted(Comparator.comparing(ProductImage::getSortOrder,
                                                Comparator.nullsLast(Comparator.naturalOrder())))
                                .map(img -> new ProductImageDTO(
                                                img.getId(),
                                                img.getImageUrl(),
                                                img.getIsPrimary(),
                                                img.getSortOrder()))
                                .collect(Collectors.toList());

                List<ProductVariantDTO> variantDTOs = product.getVariants().stream()
                                .map(var -> new ProductVariantDTO(
                                                var.getId(),
                                                var.getSku(),
                                                var.getName(),
                                                var.getSize(),
                                                var.getColor(),
                                                var.getPrice(),
                                                var.getSalePrice(),
                                                var.getCostPrice(),
                                                var.getStockQuantity()))
                                .collect(Collectors.toList());

                return new ProductDetailDTO(
                                product.getId(),
                                product.getName(),
                                product.getSlug(),
                                product.getSku(),
                                product.getDescription(),
                                product.getMaterialAndCare(),
                                product.getSizeGuide(),
                                product.getShortDescription(),
                                product.getPrice(),
                                product.getSalePrice(),
                                product.getBrand(),
                                product.getWeight(),
                                product.getDimensions(),
                                imageDTOs,
                                variantDTOs,
                                product.getCategories().stream().map(com.sunny.entity.Category::getId)
                                                .collect(Collectors.toList()),
                                product.getCategories().stream().map(com.sunny.entity.Category::getName)
                                                .collect(Collectors.toList()));
        }

        private List<Long> getAllCategoryIds(Long categoryId) {
                List<Long> ids = new java.util.ArrayList<>();
                ids.add(categoryId);
                categoryRepository.findById(categoryId).ifPresent(category -> {
                        for (Category child : category.getChildren()) {
                                ids.addAll(getAllCategoryIds(child.getId()));
                        }
                });
                return ids;
        }
}
