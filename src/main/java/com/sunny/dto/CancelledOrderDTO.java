package com.sunny.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CancelledOrderDTO(
        Long orderId,
        String orderNumber,
        String status,
        BigDecimal totalAmount,
        String cancelReason,
        String customerName,
        LocalDateTime cancelledAt) {
}
