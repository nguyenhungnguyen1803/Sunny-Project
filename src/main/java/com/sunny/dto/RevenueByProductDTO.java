package com.sunny.dto;

import java.math.BigDecimal;
import java.util.List;

public record RevenueByProductDTO(
        Long productId,
        String productName,
        String productSku,
        String categoryName,
        Integer totalQuantitySold,
        BigDecimal totalRevenue,
        BigDecimal totalCost,
        BigDecimal totalProfit,
        Double profitMarginPercent,
        Integer currentStock,
        Boolean lowStock,
        List<ProductVariantRevenueDTO> variants) {
}
