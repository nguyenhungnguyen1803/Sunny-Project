package com.sunny.dto;

import java.math.BigDecimal;

public record ProductProfitDTO(
        Long productId,
        String productName,
        BigDecimal revenue,
        BigDecimal profit,
        Double profitMarginPercent) {
}
