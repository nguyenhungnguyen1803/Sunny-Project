package com.sunny.dto;

import java.math.BigDecimal;

public record RevenueStatsDTO(
        BigDecimal totalRevenue,
        Long totalOrders,
        BigDecimal avgOrderValue,
        BigDecimal totalProfit,
        BigDecimal totalCost,
        Double profitMarginPercent,
        Double revenueChangePercent,
        Double ordersChangePercent,
        Double avgOrderValueChangePercent,
        Double profitChangePercent) {
    public static RevenueStatsDTO create(
            BigDecimal totalRevenue,
            Long totalOrders,
            BigDecimal avgOrderValue,
            BigDecimal totalProfit,
            BigDecimal totalCost,
            Double profitMarginPercent) {
        return new RevenueStatsDTO(
                totalRevenue,
                totalOrders,
                avgOrderValue,
                totalProfit,
                totalCost,
                profitMarginPercent,
                0.0, 0.0, 0.0, 0.0 // Default changes to 0
        );
    }
}
