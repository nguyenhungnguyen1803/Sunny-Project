package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InspectPurchaseOrderRequest {
    private List<ItemInspection> items;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ItemInspection {
        private Long itemId;
        private Integer actualQuantity;
        private String inspectionNote;
    }
}
