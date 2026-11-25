package com.sunny.dto;

import java.math.BigDecimal;
import java.util.List;

public record RevenueChartDataDTO(
        List<String> labels,
        List<BigDecimal> revenueData,
        List<BigDecimal> profitData,
        List<Long> orderCountData) {
}
