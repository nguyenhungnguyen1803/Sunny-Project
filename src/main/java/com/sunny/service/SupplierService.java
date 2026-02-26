package com.sunny.service;

import com.sunny.dto.SupplierDTO;
import com.sunny.entity.Supplier;
import com.sunny.repository.PurchaseOrderRepository;
import com.sunny.repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing suppliers
 */
@Service
@RequiredArgsConstructor
public class SupplierService {

    private final SupplierRepository supplierRepository;
    private final NotificationService notificationService;

    /**
     * Get all suppliers
     */
    public List<SupplierDTO> getAllSuppliers() {
        return supplierRepository.findAll().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get all active suppliers
     */
    public List<SupplierDTO> getActiveSuppliers() {
        return supplierRepository.findByIsActiveTrue().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get supplier by ID
     */
    public SupplierDTO getSupplierById(Long id) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier not found with id: " + id));
        return toDTO(supplier);
    }

    /**
     * Search suppliers by name
     */
    public List<SupplierDTO> searchSuppliers(String keyword) {
        return supplierRepository.findByNameContainingIgnoreCase(keyword).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Create new supplier
     */
    @Transactional
    public SupplierDTO createSupplier(SupplierDTO dto) {
        // Validate unique code
        if (supplierRepository.existsByCode(dto.getCode())) {
            throw new RuntimeException("Supplier code already exists: " + dto.getCode());
        }

        Supplier supplier = new Supplier();
        supplier.setName(dto.getName());
        supplier.setCode(dto.getCode());
        supplier.setContactPerson(dto.getContactPerson());
        supplier.setEmail(dto.getEmail());
        supplier.setPhone(dto.getPhone());
        supplier.setAddress(dto.getAddress());
        supplier.setTaxCode(dto.getTaxCode());
        supplier.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        supplier.setNotes(dto.getNotes());

        Supplier saved = supplierRepository.save(supplier);

        // Trigger notification
        notificationService.createNotificationForAdmins(
                "Nhà cung cấp mới: " + saved.getName(),
                "Mã NCC: " + saved.getCode() + " - Người liên hệ: " + saved.getContactPerson(),
                "SUPPLIER_NEW",
                "/admin/suppliers");

        return toDTO(saved);
    }

    /**
     * Update supplier
     */
    @Transactional
    public SupplierDTO updateSupplier(Long id, SupplierDTO dto) {
        Supplier supplier = supplierRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Supplier not found with id: " + id));

        // Check code uniqueness if changed
        if (!supplier.getCode().equals(dto.getCode()) && supplierRepository.existsByCode(dto.getCode())) {
            throw new RuntimeException("Supplier code already exists: " + dto.getCode());
        }

        supplier.setName(dto.getName());
        supplier.setCode(dto.getCode());
        supplier.setContactPerson(dto.getContactPerson());
        supplier.setEmail(dto.getEmail());
        supplier.setPhone(dto.getPhone());
        supplier.setAddress(dto.getAddress());
        supplier.setTaxCode(dto.getTaxCode());
        supplier.setIsActive(dto.getIsActive());
        supplier.setNotes(dto.getNotes());

        Supplier updated = supplierRepository.save(supplier);
        return toDTO(updated);
    }

    private final PurchaseOrderRepository purchaseOrderRepository;

    /**
     * Delete supplier
     * - If supplier has purchase orders: Throw exception (cannot delete due to
     * constraints)
     * - If no purchase orders: Hard delete from database
     */
    @Transactional
    public void deleteSupplier(Long id) {
        if (!supplierRepository.existsById(id)) {
            throw new RuntimeException("Supplier not found with id: " + id);
        }

        if (purchaseOrderRepository.existsBySupplierId(id)) {
            throw new RuntimeException("Không thể xóa nhà cung cấp này vì đã có dữ liệu phiếu nhập hàng liên quan. " +
                    "Vui lòng chuyển trạng thái sang 'Ngừng hoạt động' nếu không còn hợp tác.");
        }

        supplierRepository.deleteById(id);
    }

    /**
     * Convert entity to DTO
     */
    private SupplierDTO toDTO(Supplier supplier) {
        SupplierDTO dto = new SupplierDTO();
        dto.setId(supplier.getId());
        dto.setName(supplier.getName());
        dto.setCode(supplier.getCode());
        dto.setContactPerson(supplier.getContactPerson());
        dto.setEmail(supplier.getEmail());
        dto.setPhone(supplier.getPhone());
        dto.setAddress(supplier.getAddress());
        dto.setTaxCode(supplier.getTaxCode());
        dto.setIsActive(supplier.getIsActive());
        dto.setNotes(supplier.getNotes());
        dto.setCreatedAt(supplier.getCreatedAt());
        dto.setUpdatedAt(supplier.getUpdatedAt());
        return dto;
    }
}
