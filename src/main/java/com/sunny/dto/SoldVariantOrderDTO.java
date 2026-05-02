package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoldVariantOrderDTO {
    private Long orderId;
    private String orderNumber;
    private LocalDateTime createdAt;
    private Integer quantity;
    private String status;
}
