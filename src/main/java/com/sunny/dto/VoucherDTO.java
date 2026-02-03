package com.sunny.dto;

import com.sunny.entity.Voucher;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record VoucherDTO(
        Long id,

        @NotBlank(message = "Mã voucher không được để trống") String code,

        String description,

        @NotNull(message = "Loại giảm giá không được để trống") Voucher.DiscountType discountType,

        @NotNull(message = "Giá trị giảm không được để trống") @Positive(message = "Giá trị giảm phải lớn hơn 0") BigDecimal discountValue,

        BigDecimal minOrderAmount,

        BigDecimal maxDiscountAmount,

        @NotNull(message = "Ngày bắt đầu không được để trống") LocalDateTime startDate,

        @NotNull(message = "Ngày kết thúc không được để trống") LocalDateTime endDate,

        Integer usageLimit,

        Integer usageCount,

        Integer perUserLimit,

        Boolean isActive,

        LocalDateTime createdAt,

        LocalDateTime updatedAt) {
}
