package com.sunny.repository;

import com.sunny.entity.Voucher;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VoucherRepository extends JpaRepository<Voucher, Long> {
    Optional<Voucher> findByCode(String code);

    boolean existsByCode(String code);

    @Query(value = "SELECT * FROM vouchers WHERE code = :code FOR UPDATE", nativeQuery = true)
    Optional<Voucher> findByCodeWithLock(@Param("code") String code);
}
