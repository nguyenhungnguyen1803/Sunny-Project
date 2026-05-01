package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoldVariantDTO {
    private Long variantId;
    private String productName;
    private String sku;
    private String size;
    private String color;
    private Integer totalQuantitySold;
    private LocalDateTime lastSoldAt;
    private List<SoldVariantOrderDTO> orders;
}
