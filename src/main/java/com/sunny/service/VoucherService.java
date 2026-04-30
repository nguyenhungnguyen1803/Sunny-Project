package com.sunny.service;

import com.sunny.dto.VoucherDTO;
import com.sunny.dto.VoucherUsageDTO;
import com.sunny.entity.Order;
import com.sunny.entity.Voucher;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.VoucherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class VoucherService {

    private final VoucherRepository voucherRepository;
    private final OrderRepository orderRepository;
    private final com.sunny.repository.VoucherUsageRepository voucherUsageRepository;

    public List<VoucherDTO> getAllVouchers() {
        return voucherRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public List<VoucherDTO> searchVouchers(String query) {
        if (query == null || query.isBlank()) {
            return getAllVouchers();
        }
        String lowerQuery = query.toLowerCase();
        return voucherRepository.findAll(org.springframework.data.domain.Sort.by(org.springframework.data.domain.Sort.Direction.DESC, "createdAt")).stream()
                .filter(v -> v.getCode().toLowerCase().contains(lowerQuery) ||
                        (v.getDescription() != null && v.getDescription().toLowerCase().contains(lowerQuery)))
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    public VoucherDTO getVoucherById(Long id) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại với ID: " + id));
        return mapToDTO(voucher);
    }

    @Transactional
    public VoucherDTO createVoucher(VoucherDTO dto) {
        if (voucherRepository.existsByCode(dto.code())) {
            throw new RuntimeException("Mã voucher đã tồn tại: " + dto.code());
        }

        Voucher voucher = new Voucher();
        updateVoucherFromDTO(voucher, dto);

        voucher = voucherRepository.save(voucher);
        return mapToDTO(voucher);
    }

    @Transactional
    public VoucherDTO updateVoucher(Long id, VoucherDTO dto) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại với ID: " + id));

        // Note: Biz logic usually doesn't allow changing the code
        updateVoucherFromDTO(voucher, dto);

        voucher = voucherRepository.save(voucher);
        return mapToDTO(voucher);
    }

    @Transactional
    public void deleteVoucher(Long id) {
        if (!voucherRepository.existsById(id)) {
            throw new RuntimeException("Voucher không tồn tại với ID: " + id);
        }

        // Check if voucher has been used in any order
        if (orderRepository.existsByVoucherId(id)) {
            throw new RuntimeException("Không thể xóa voucher đã có người sử dụng!");
        }

        voucherRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<VoucherUsageDTO> getVoucherUsage(Long id) {
        if (!voucherRepository.existsById(id)) {
            throw new RuntimeException("Voucher không tồn tại với ID: " + id);
        }

        List<Order> orders = orderRepository.findByVoucherId(id);
        return orders.stream()
                .map(order -> new VoucherUsageDTO(
                        order.getId(),
                        order.getOrderNumber(),
                        order.getUser().getLastName() + " " + order.getUser().getFirstName(), // Assuming User entity has these fields
                        order.getUser().getEmail(),
                        order.getCreatedAt(),
                        order.getTotalAmount(),
                        order.getDiscountAmount(),
                        order.getStatus().name()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public VoucherDTO toggleVoucherStatus(Long id) {
        Voucher voucher = voucherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Voucher không tồn tại với ID: " + id));

        voucher.setIsActive(!Boolean.TRUE.equals(voucher.getIsActive()));
        voucher = voucherRepository.save(voucher);
        return mapToDTO(voucher);
    }

    public void validateVoucher(String code, BigDecimal orderAmount, Long userId) {
        Voucher voucher = voucherRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Mã voucher không hợp lệ!"));
        
        validateVoucherLogic(voucher, orderAmount, userId);
    }

    public void validateVoucherLogic(Voucher voucher, BigDecimal orderAmount, Long userId) {
        if (!Boolean.TRUE.equals(voucher.getIsActive())) {
            throw new RuntimeException("Voucher này đã bị vô hiệu hóa!");
        }

        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(voucher.getStartDate())) {
            throw new RuntimeException("Voucher chưa đến thời gian áp dụng!");
        }
        if (now.isAfter(voucher.getEndDate())) {
            throw new RuntimeException("Voucher đã hết hạn sử dụng!");
        }

        if (voucher.getUsageLimit() != null && voucher.getUsageCount() >= voucher.getUsageLimit()) {
            throw new RuntimeException("Voucher đã hết lượt sử dụng!");
        }

        if (voucher.getMinOrderAmount() != null && orderAmount.compareTo(voucher.getMinOrderAmount()) < 0) {
            throw new RuntimeException("Đơn hàng chưa đạt giá trị tối thiểu để áp dụng voucher!");
        }

        if (userId != null && voucher.getPerUserLimit() != null) {
            long userUsage = voucherUsageRepository.countByUserIdAndVoucherId(userId, voucher.getId());
            if (userUsage >= voucher.getPerUserLimit()) {
                throw new RuntimeException("Bạn đã hết lượt sử dụng voucher này!");
            }
        }
    }

    public BigDecimal calculateDiscount(String code, BigDecimal orderAmount, Long userId) {
        Voucher voucher = voucherRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Mã voucher không hợp lệ!"));

        validateVoucher(code, orderAmount, userId);

        BigDecimal discount = BigDecimal.ZERO;
        if (voucher.getDiscountType() == Voucher.DiscountType.PERCENTAGE) {
            discount = orderAmount.multiply(voucher.getDiscountValue().divide(new BigDecimal("100")));
            if (voucher.getMaxDiscountAmount() != null && discount.compareTo(voucher.getMaxDiscountAmount()) > 0) {
                discount = voucher.getMaxDiscountAmount();
            }
        } else {
            discount = voucher.getDiscountValue();
        }

        // Discount cannot exceed order amount
        if (discount.compareTo(orderAmount) > 0) {
            discount = orderAmount;
        }

        return discount.setScale(2, java.math.RoundingMode.HALF_UP);
    }

    @Transactional
    public void incrementUsageCount(String code) {
        Voucher voucher = voucherRepository.findByCode(code).orElse(null);
        if (voucher != null) {
            voucher.setUsageCount(voucher.getUsageCount() + 1);
            voucherRepository.save(voucher);
        }
    }

    @Transactional
    public void decrementUsageCount(String code) {
        Voucher voucher = voucherRepository.findByCode(code).orElse(null);
        if (voucher != null && voucher.getUsageCount() > 0) {
            voucher.setUsageCount(voucher.getUsageCount() - 1);
            voucherRepository.save(voucher);
        }
    }

    private VoucherDTO mapToDTO(Voucher voucher) {
        return new VoucherDTO(
                voucher.getId(),
                voucher.getCode(),
                voucher.getDescription(),
                voucher.getDiscountType(),
                voucher.getDiscountValue(),
                voucher.getMinOrderAmount(),
                voucher.getMaxDiscountAmount(),
                voucher.getStartDate(),
                voucher.getEndDate(),
                voucher.getUsageLimit(),
                voucher.getUsageCount(),
                voucher.getPerUserLimit(),
                voucher.getIsActive(),
                voucher.getCreatedAt(),
                voucher.getUpdatedAt());
    }

    private void updateVoucherFromDTO(Voucher voucher, VoucherDTO dto) {
        voucher.setCode(dto.code());
        voucher.setDescription(dto.description());
        voucher.setDiscountType(dto.discountType());
        voucher.setDiscountValue(dto.discountValue());
        voucher.setMinOrderAmount(dto.minOrderAmount() != null ? dto.minOrderAmount() : java.math.BigDecimal.ZERO);
        voucher.setMaxDiscountAmount(dto.maxDiscountAmount());
        voucher.setStartDate(dto.startDate());
        voucher.setEndDate(dto.endDate());
        voucher.setUsageLimit(dto.usageLimit());
        voucher.setPerUserLimit(dto.perUserLimit() != null ? dto.perUserLimit() : 1);
        voucher.setIsActive(dto.isActive() != null ? dto.isActive() : true);
    }
}
