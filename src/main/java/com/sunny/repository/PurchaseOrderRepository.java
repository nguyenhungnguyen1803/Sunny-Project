package com.sunny.repository;

import com.sunny.entity.PurchaseOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface PurchaseOrderRepository extends JpaRepository<PurchaseOrder, Long> {
    
    /**
     * Find purchase order by PO number
     */
    Optional<PurchaseOrder> findByPoNumber(String poNumber);
    
    /**
     * Find purchase order with items loaded
     */
    @Query("SELECT po FROM PurchaseOrder po LEFT JOIN FETCH po.items WHERE po.id = :id")
    Optional<PurchaseOrder> findByIdWithItems(@Param("id") Long id);
    
    /**
     * Find all purchase orders ordered by creation date descending
     */
    List<PurchaseOrder> findAllByOrderByCreatedAtDesc();
    
    /**
     * Find all purchase orders by status ordered by creation date descending
     */
    List<PurchaseOrder> findByStatusOrderByCreatedAtDesc(PurchaseOrder.Status status);
    
    /**
     * Find purchase orders by supplier
     */
    List<PurchaseOrder> findBySupplierId(Long supplierId);
    
    /**
     * Find purchase orders by date range
     */
    List<PurchaseOrder> findByOrderDateBetween(LocalDate startDate, LocalDate endDate);
    
    /**
     * Find latest purchase order number for generating new PO number
     */
    @Query("SELECT po.poNumber FROM PurchaseOrder po ORDER BY po.createdAt DESC")
    List<String> findLatestPoNumber();
    
    /**
     * Check if PO number exists
     */
    boolean existsByPoNumber(String poNumber);

    /**
     * Search purchase orders with multiple filters
     */
    @Query("SELECT po FROM PurchaseOrder po " +
           "WHERE (:poNumber IS NULL OR po.poNumber LIKE %:poNumber%) " +
           "AND (:supplierId IS NULL OR po.supplier.id = :supplierId) " +
           "AND (:startDate IS NULL OR po.orderDate >= :startDate) " +
           "AND (:endDate IS NULL OR po.orderDate <= :endDate) " +
           "AND (:status IS NULL OR po.status = :status) " +
           "ORDER BY po.createdAt DESC")
    List<PurchaseOrder> findWithFilters(
            @Param("poNumber") String poNumber,
            @Param("supplierId") Long supplierId,
            @Param("startDate") LocalDate startDate,
            @Param("endDate") LocalDate endDate,
            @Param("status") PurchaseOrder.Status status
    );

    /**
     * Check if supplier has any purchase orders
     */
    boolean existsBySupplierId(Long supplierId);
}
