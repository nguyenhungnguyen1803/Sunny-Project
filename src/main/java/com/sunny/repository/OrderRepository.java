package com.sunny.repository;

import com.sunny.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);

    @Query("SELECT o FROM Order o LEFT JOIN FETCH o.items WHERE o.id = :id")
    Optional<Order> findByIdWithItems(@Param("id") Long id);

    List<Order> findByUserId(Long userId);

    Page<Order> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    @Query("SELECT o FROM Order o WHERE o.user.id = :userId AND o.status = :status ORDER BY o.createdAt DESC")
    Page<Order> findByUserIdAndStatus(@Param("userId") Long userId, @Param("status") Order.Status status, Pageable pageable);

    List<Order> findByUserIdAndStatus(Long userId, Order.Status status);

    @Query("SELECT o FROM Order o WHERE o.status = :status ORDER BY o.createdAt DESC")
    List<Order> findByStatusOrderByCreatedAtDesc(@Param("status") Order.Status status);
    
    // NEW: For staff to get all orders with pagination
    @Query("SELECT o FROM Order o ORDER BY o.createdAt DESC")
    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    // NEW: For staff to get all orders by status with pagination
    @Query("SELECT o FROM Order o WHERE o.status = :status ORDER BY o.createdAt DESC")
    Page<Order> findByStatus(@Param("status") Order.Status status, Pageable pageable);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.user.id = :userId")
    long countByUserId(@Param("userId") Long userId);

    boolean existsByVoucherId(Long voucherId);

    @Query("SELECT o FROM Order o JOIN FETCH o.user WHERE o.voucher.id = :voucherId ORDER BY o.createdAt DESC")
    List<Order> findByVoucherId(@Param("voucherId") Long voucherId);

    @Query("SELECT COUNT(o) FROM Order o WHERE o.user.id = :userId AND o.voucher.id = :voucherId AND o.status != 'CANCELLED'")
    long countByUserIdAndVoucherId(@Param("userId") Long userId, @Param("voucherId") Long voucherId);

    // NEW: Find orders assigned to a specific staff
    @Query("SELECT o FROM Order o WHERE o.assignedStaff.id = :staffId ORDER BY o.createdAt DESC")
    List<Order> findByAssignedStaffId(@Param("staffId") Long staffId);

    // NEW: Find orders assigned to a specific staff with status filter
    @Query("SELECT o FROM Order o WHERE o.assignedStaff.id = :staffId AND o.status = :status ORDER BY o.createdAt DESC")
    List<Order> findByAssignedStaffIdAndStatus(@Param("staffId") Long staffId, @Param("status") Order.Status status);

    long countByCreatedAtBetween(java.time.LocalDateTime start, java.time.LocalDateTime end);

    @Query("SELECT o FROM Order o WHERE o.status = :status AND o.createdAt BETWEEN :startDate AND :endDate ORDER BY o.createdAt DESC")
    List<Order> findByStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
            @Param("status") Order.Status status,
            @Param("startDate") java.time.LocalDateTime startDate,
            @Param("endDate") java.time.LocalDateTime endDate);

    List<Order> findByCreatedAtBetweenOrderByCreatedAtDesc(
            java.time.LocalDateTime startDate,
            java.time.LocalDateTime endDate);
}
