package com.sunny.dto;

import java.math.BigDecimal;

public record ProductVariantRevenueDTO(
        Long variantId,
        String variantName,
        String size,
        String color,
        Integer quantitySold,
        BigDecimal revenue,
        BigDecimal cost,
        BigDecimal profit,
        Double profitMarginPercent,
        Integer currentStock) {
}
