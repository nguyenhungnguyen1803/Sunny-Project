package com.sunny.repository;

import com.sunny.entity.InventoryAudit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InventoryAuditRepository extends JpaRepository<InventoryAudit, Long> {
        @org.springframework.data.jpa.repository.Query("SELECT a FROM InventoryAudit a WHERE " +
                        "(:search IS NULL OR LOWER(a.product.name) LIKE LOWER(CONCAT('%', :search, '%')) OR LOWER(a.variant.sku) LIKE LOWER(CONCAT('%', :search, '%'))) AND "
                        +
                        "(:startDate IS NULL OR a.createdAt >= :startDate) AND " +
                        "(:endDate IS NULL OR a.createdAt <= :endDate) AND " +
                        "(:status IS NULL OR a.status = :status) AND " +
                        "(:staffId IS NULL OR a.staff.id = :staffId) AND " +
                        "(:onlyDiscrepancy = false OR a.discrepancy <> 0) " +
                        "ORDER BY a.createdAt DESC")
        Page<InventoryAudit> findAllWithFilters(
                        @org.springframework.data.repository.query.Param("search") String search,
                        @org.springframework.data.repository.query.Param("startDate") java.time.LocalDateTime startDate,
                        @org.springframework.data.repository.query.Param("endDate") java.time.LocalDateTime endDate,
                        @org.springframework.data.repository.query.Param("status") InventoryAudit.AuditStatus status,
                        @org.springframework.data.repository.query.Param("staffId") Long staffId,
                        @org.springframework.data.repository.query.Param("onlyDiscrepancy") boolean onlyDiscrepancy,
                        Pageable pageable);

        @org.springframework.data.jpa.repository.Query("SELECT COUNT(a) FROM InventoryAudit a WHERE a.status = 'PENDING'")
        long countPendingAudits();

        @org.springframework.data.jpa.repository.Query("SELECT SUM(a.discrepancy) FROM InventoryAudit a WHERE a.discrepancy < 0 AND CAST(a.createdAt AS LocalDate) = CURRENT_DATE")
        Integer sumNegativeDiscrepancyToday();

        @org.springframework.data.jpa.repository.Query("SELECT SUM(a.discrepancy) FROM InventoryAudit a WHERE a.discrepancy > 0 AND CAST(a.createdAt AS LocalDate) = CURRENT_DATE")
        Integer sumPositiveDiscrepancyToday();

        @org.springframework.data.jpa.repository.Query("SELECT COUNT(a) FROM InventoryAudit a WHERE CAST(a.createdAt AS LocalDate) = CURRENT_DATE")
        long countAuditsToday();
}
