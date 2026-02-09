package com.sunny.repository;

import com.sunny.entity.Supplier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SupplierRepository extends JpaRepository<Supplier, Long> {
    
    /**
     * Find supplier by code
     */
    Optional<Supplier> findByCode(String code);
    
    /**
     * Find all active suppliers
     */
    List<Supplier> findByIsActiveTrue();
    
    /**
     * Search suppliers by name containing keyword (case-insensitive)
     */
    List<Supplier> findByNameContainingIgnoreCase(String keyword);
    
    /**
     * Check if supplier code exists
     */
    boolean existsByCode(String code);
}
