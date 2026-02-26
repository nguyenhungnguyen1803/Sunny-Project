package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateReturnRequestDTO {
    private Long orderId;
    private String reason;
    private String customReason;
    private List<String> imageUrls; // Base64 hoặc URL
}
