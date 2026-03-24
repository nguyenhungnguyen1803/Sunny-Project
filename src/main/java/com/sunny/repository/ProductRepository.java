package com.sunny.repository;

import com.sunny.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    
    @EntityGraph(attributePaths = {"images", "variants"})
    Optional<Product> findBySlug(String slug);
    
    Optional<Product> findBySku(String sku);
    
    @EntityGraph(attributePaths = {"images", "category"})
    List<Product> findByIsActiveTrue();
    
    @EntityGraph(attributePaths = {"images", "categories", "category"})
    @Query("SELECT DISTINCT p FROM Product p LEFT JOIN p.categories c WHERE p.isActive = true " +
           "AND (:categoryIds IS NULL OR p.category.id IN :categoryIds OR c.id IN :categoryIds) " +
           "AND (:minPrice IS NULL OR COALESCE(p.salePrice, p.price) >= :minPrice) " +
           "AND (:maxPrice IS NULL OR COALESCE(p.salePrice, p.price) <= :maxPrice) " +
           "AND (:searchKeyword IS NULL OR :searchKeyword = '' OR LOWER(p.name) LIKE LOWER(CONCAT('%', :searchKeyword, '%')))")
    List<Product> findActiveProductsWithFilters(
            @Param("categoryIds") List<Long> categoryIds,
            @Param("minPrice") BigDecimal minPrice,
            @Param("maxPrice") BigDecimal maxPrice,
            @Param("searchKeyword") String searchKeyword
    );
    
    @EntityGraph(attributePaths = { "images", "categories", "category" })
    @Query("SELECT DISTINCT p FROM Product p LEFT JOIN p.categories c WHERE p.isActive = true " +
            "AND p.id <> :productId " +
            "AND (:categoryIds IS NULL OR p.category.id IN :categoryIds OR c.id IN :categoryIds)")
    List<Product> getRelatedProductsByCategories(
            @Param("productId") Long productId,
            @Param("categoryIds") List<Long> categoryIds,
            Pageable pageable);

    @EntityGraph(attributePaths = { "images", "category" })
    @Override
    List<Product> findAll();

    @EntityGraph(attributePaths = { "images", "category" })
    @Override
    Optional<Product> findById(Long id);

    @EntityGraph(attributePaths = { "images", "category", "variants" })
    @Query("SELECT DISTINCT p FROM Product p LEFT JOIN p.variants v " +
           "WHERE p.isActive = true " +
           "AND (p.stockQuantity < :threshold OR v.stockQuantity < :threshold)")
    List<Product> findByLowStock(@Param("threshold") Integer threshold);

    boolean existsByCategoryId(Long categoryId);

    long countByCreatedAtBetween(java.time.LocalDateTime start, java.time.LocalDateTime end);

    @Query(value = "SELECT category_id, COUNT(*) FROM product_category_assignment GROUP BY category_id", nativeQuery = true)
    List<Object[]> countProductsByCategory();
}
