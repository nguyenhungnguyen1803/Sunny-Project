package com.sunny.dto;

import java.math.BigDecimal;
import java.util.List;

public record ProfitAnalysisDTO(
                Double overallProfitMargin,
                BigDecimal totalRevenue,
                BigDecimal totalProfit,
                List<ProductProfitDTO> topProfitableProducts,
                List<ProductProfitDTO> leastProfitableProducts,
                List<ProductProfitDTO> negativeMarginProducts) {
}
