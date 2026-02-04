package com.sunny.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record VoucherUsageDTO(
        Long orderId,
        String orderNumber,
        String customerName,
        String customerEmail,
        LocalDateTime usageDate,
        BigDecimal orderTotal,
        BigDecimal discountAmount,
        String orderStatus
) {}
