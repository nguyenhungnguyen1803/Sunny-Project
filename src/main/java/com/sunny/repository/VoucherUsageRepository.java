package com.sunny.repository;

import com.sunny.entity.VoucherUsage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface VoucherUsageRepository extends JpaRepository<VoucherUsage, Long> {

    @Query("SELECT COUNT(vu) FROM VoucherUsage vu WHERE vu.user.id = :userId AND vu.voucher.id = :voucherId")
    long countByUserIdAndVoucherId(@Param("userId") Long userId, @Param("voucherId") Long voucherId);

    VoucherUsage findByUserIdAndVoucherIdAndOrderId(Long userId, Long voucherId, Long orderId);
}
