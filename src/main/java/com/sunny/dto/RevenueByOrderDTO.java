package com.sunny.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RevenueByOrderDTO(
        Long orderId,
        String orderNumber,
        LocalDateTime deliveryDate,
        String customerName,
        String customerEmail,
        BigDecimal totalAmount,
        BigDecimal costPrice,
        BigDecimal profit,
        Double profitMarginPercent,
        Integer itemCount) {
}
