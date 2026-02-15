package com.sunny.service;

import com.sunny.entity.*;
import com.sunny.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryService {

    private final ProductVariantRepository variantRepository;
    private final InventoryMovementRepository movementRepository;
    private final InventoryAuditRepository auditRepository;
    private final UserRepository userRepository;

    public Map<String, Object> getInventory() {
        List<ProductVariant> variants = variantRepository.findAll();
        List<Map<String, Object>> inventoryData = variants.stream()
                .map(this::mapVariantToDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("inventory", inventoryData);
        return response;
    }

    public Map<String, Object> getLowStock() {
        List<ProductVariant> lowStockVariants = variantRepository.findLowStockVariants();
        List<Map<String, Object>> lowStockData = lowStockVariants.stream()
                .map(this::mapVariantToDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("lowStock", lowStockData);
        return response;
    }

    @Transactional
    public Map<String, Object> importStock(String username, Long variantId, Integer quantity, String reason) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Biến thể không tồn tại"));
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Nhân viên không tồn tại"));

        variant.setStockQuantity(variant.getStockQuantity() + quantity);
        variantRepository.save(variant);

        InventoryMovement movement = InventoryMovement.builder()
                .product(variant.getProduct())
                .variant(variant)
                .movementType(InventoryMovement.MovementType.IMPORT)
                .quantity(quantity)
                .reason(reason)
                .staff(staff)
                .build();
        movementRepository.save(movement);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Nhập kho thành công: +" + quantity);
        return response;
    }

    @Transactional
    public Map<String, Object> exportStock(String username, Long variantId, Integer quantity, String reason) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Biến thể không tồn tại"));
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Nhân viên không tồn tại"));

        if (variant.getStockQuantity() < quantity) {
            throw new RuntimeException("Không đủ tồn kho để xuất! (Hiện có: " + variant.getStockQuantity() + ")");
        }

        variant.setStockQuantity(variant.getStockQuantity() - quantity);
        variantRepository.save(variant);

        InventoryMovement movement = InventoryMovement.builder()
                .product(variant.getProduct())
                .variant(variant)
                .movementType(InventoryMovement.MovementType.EXPORT)
                .quantity(quantity)
                .reason(reason)
                .staff(staff)
                .build();
        movementRepository.save(movement);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Xuất kho thành công: -" + quantity);
        return response;
    }

    @Transactional
    public Map<String, Object> submitAudit(String username, Long variantId, Integer actualQuantity, String reason) {
        ProductVariant variant = variantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Biến thể không tồn tại"));
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Nhân viên không tồn tại"));

        int systemQuantity = variant.getStockQuantity();
        int discrepancy = actualQuantity - systemQuantity;

        InventoryAudit audit = InventoryAudit.builder()
                .product(variant.getProduct())
                .variant(variant)
                .systemQuantity(systemQuantity)
                .actualQuantity(actualQuantity)
                .discrepancy(discrepancy)
                .reason(reason)
                .status(InventoryAudit.AuditStatus.DRAFT) // Manual starts as DRAFT
                .staff(staff)
                .build();
        auditRepository.save(audit);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã lưu phiếu kiểm kê nháp (DRAFT). Vui lòng tích chọn và gửi.");
        return response;
    }

    @Transactional(readOnly = true)
    public byte[] exportAuditExcel(List<Long> variantIds) throws IOException {
        List<ProductVariant> variants;
        if (variantIds == null || variantIds.isEmpty()) {
            variants = variantRepository.findAll();
        } else {
            variants = variantRepository.findAllById(variantIds);
        }

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("KiemKe");

            // Header
            Row headerRow = sheet.createRow(0);
            String[] headers = { "SKU", "Tên Sản Phẩm", "Biến Thể", "Số Lượng Hệ Thống", "Số Lượng Thực Tế",
                    "Ghi Chú" };
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                CellStyle style = workbook.createCellStyle();
                Font font = workbook.createFont();
                font.setBold(true);
                style.setFont(font);
                cell.setCellStyle(style);
            }

            // Data
            int rowNum = 1;
            for (ProductVariant v : variants) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(v.getSku());
                row.createCell(1).setCellValue(v.getProduct().getName());

                String variantName = "";
                if (v.getSize() != null)
                    variantName += v.getSize() + " ";
                if (v.getColor() != null)
                    variantName += v.getColor();
                row.createCell(2).setCellValue(variantName.trim());

                row.createCell(3).setCellValue(v.getStockQuantity());
                // Cell 4 (Actual Quantity) is left empty for user input
                // Cell 5 (Note) is left empty
            }

            // Autosize columns
            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }

    @Transactional
    public Map<String, Object> importAuditExcel(String username, MultipartFile file) {
        Map<String, Object> response = new HashMap<>();
        User staff = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Nhân viên không tồn tại"));

        int successCount = 0;
        int errorCount = 0;
        List<String> errors = new ArrayList<>();

        try (Workbook workbook = WorkbookFactory.create(file.getInputStream())) {
            Sheet sheet = workbook.getSheetAt(0);

            // Assuming header is at row 0
            // We need to find column indexes for SKU, Actual Quantity, and Note
            int skuIdx = -1;
            int actualQtyIdx = -1;
            int noteIdx = -1;

            Row headerRow = sheet.getRow(0);
            if (headerRow == null) {
                response.put("success", false);
                response.put("message", "File không có tiêu đề");
                return response;
            }

            for (Cell cell : headerRow) {
                String header = cell.getStringCellValue().trim();
                if (header.equalsIgnoreCase("SKU"))
                    skuIdx = cell.getColumnIndex();
                else if (header.contains("Số Lượng Thực Tế"))
                    actualQtyIdx = cell.getColumnIndex();
                else if (header.equalsIgnoreCase("Ghi Chú"))
                    noteIdx = cell.getColumnIndex();
            }

            if (skuIdx == -1 || actualQtyIdx == -1) {
                response.put("success", false);
                response.put("message", "Không tìm thấy cột SKU hoặc Số Lượng Thực Tế");
                return response;
            }

            for (Row row : sheet) {
                if (row.getRowNum() == 0)
                    continue; // Skip header

                Cell skuCell = row.getCell(skuIdx);
                Cell actualQtyCell = row.getCell(actualQtyIdx);
                Cell noteCell = (noteIdx != -1) ? row.getCell(noteIdx) : null;

                if (skuCell == null || actualQtyCell == null)
                    continue;

                String sku = getCellValueAsString(skuCell);
                // Handle numeric cells for stock. If cell is blank or not numeric/string, skip
                // or error
                Integer actualQuantity = null;
                try {
                    if (actualQtyCell.getCellType() == CellType.NUMERIC) {
                        actualQuantity = (int) actualQtyCell.getNumericCellValue();
                    } else if (actualQtyCell.getCellType() == CellType.STRING) {
                        String val = actualQtyCell.getStringCellValue().trim();
                        if (!val.isEmpty())
                            actualQuantity = Integer.parseInt(val);
                    }
                } catch (Exception e) {
                    // Ignore parsing errors, just treat as no input
                }

                if (sku == null || sku.isEmpty() || actualQuantity == null)
                    continue;

                String reason = (noteCell != null) ? getCellValueAsString(noteCell) : null;

                try {
                    final String finalSku = sku;
                    ProductVariant variant = variantRepository.findBySku(finalSku)
                            .orElseThrow(() -> new RuntimeException("SKU " + finalSku + " không tồn tại"));

                    int systemQuantity = variant.getStockQuantity();
                    int discrepancy = actualQuantity - systemQuantity;

                    InventoryAudit audit = InventoryAudit.builder()
                            .product(variant.getProduct())
                            .variant(variant)
                            .systemQuantity(systemQuantity)
                            .actualQuantity(actualQuantity)
                            .discrepancy(discrepancy)
                            .reason(reason != null && !reason.isEmpty() ? reason : "Nhập từ file Excel")
                            .status(InventoryAudit.AuditStatus.DRAFT) // Import starts as DRAFT
                            .staff(staff)
                            .build();

                    auditRepository.save(audit);
                    successCount++;
                } catch (Exception e) {
                    errorCount++;
                    errors.add("Lỗi tại dòng " + (row.getRowNum() + 1) + " (SKU " + sku + "): " + e.getMessage());
                }
            }

        } catch (Exception e) {
            log.error("Error importing Excel", e);
            response.put("success", false);
            response.put("message", "Lỗi đọc file: " + e.getMessage());
            return response;
        }

        response.put("success", true);
        response.put("message", "Đã xử lý file. Thành công: " + successCount + ", Thất bại: " + errorCount);
        if (!errors.isEmpty()) {
            response.put("errors", errors);
        }
        return response;
    }

    private String getCellValueAsString(Cell cell) {
        if (cell == null)
            return "";
        switch (cell.getCellType()) {
            case STRING:
                return cell.getStringCellValue();
            case NUMERIC:
                return String.valueOf((long) cell.getNumericCellValue());
            case BOOLEAN:
                return String.valueOf(cell.getBooleanCellValue());
            default:
                return "";
        }
    }

    public Map<String, Object> getMovements(int page, int size) {
        Page<InventoryMovement> movementsPage = movementRepository
                .findAllByOrderByCreatedAtDesc(PageRequest.of(page, size));
        List<Map<String, Object>> movementData = movementsPage.getContent().stream()
                .map(this::mapMovementToDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("movements", movementData);
        response.put("totalPages", movementsPage.getTotalPages());
        return response;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAudits(int page, int size, String search, java.time.LocalDate startDateValue,
            java.time.LocalDate endDateValue, String status, Long staffId, boolean onlyDiscrepancy) {
        java.time.LocalDateTime startDateTime = startDateValue != null ? startDateValue.atStartOfDay() : null;
        java.time.LocalDateTime endDateTime = endDateValue != null ? endDateValue.atTime(23, 59, 59) : null;

        InventoryAudit.AuditStatus auditStatus = null;
        if (status != null && !status.equalsIgnoreCase("ALL")) {
            try {
                auditStatus = InventoryAudit.AuditStatus.valueOf(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                // Ignore invalid status
            }
        }

        Page<InventoryAudit> auditsPage = auditRepository.findAllWithFilters(search, startDateTime, endDateTime,
                auditStatus, staffId, onlyDiscrepancy, PageRequest.of(page, size));
        List<Map<String, Object>> auditData = auditsPage.getContent().stream()
                .map(this::mapAuditToDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("audits", auditData);
        response.put("totalPages", auditsPage.getTotalPages());
        response.put("totalElements", auditsPage.getTotalElements());
        return response;
    }

    @Transactional
    public Map<String, Object> approveAudit(Long auditId, String adminUsername) {
        InventoryAudit audit = auditRepository.findById(auditId)
                .orElseThrow(() -> new RuntimeException("Phiếu kiểm kê không tồn tại"));

        if (audit.getStatus() != InventoryAudit.AuditStatus.PENDING) {
            throw new RuntimeException("Chỉ có thể duyệt phiếu ở trạng thái CHỜ DUYỆT");
        }

        User admin = userRepository.findByUsername(adminUsername)
                .orElseThrow(() -> new RuntimeException("Admin không tồn tại"));

        ProductVariant variant = audit.getVariant();
        if (variant == null) {
            throw new RuntimeException("Không tìm thấy biến thể sản phẩm liên kết");
        }

        // 1. Cập nhật tồn kho
        variant.setStockQuantity(audit.getActualQuantity());
        variantRepository.save(variant);

        // 2. Tạo lịch sử thay đổi kho (InventoryMovement)
        InventoryMovement movement = InventoryMovement.builder()
                .product(variant.getProduct())
                .variant(variant)
                .movementType(InventoryMovement.MovementType.AUDIT_ADJUSTMENT)
                .quantity(audit.getDiscrepancy())
                .reason("Duyệt kiểm kê: " + (audit.getReason() != null ? audit.getReason() : "Không có lý do"))
                .staff(audit.getStaff())
                .build();
        movementRepository.save(movement);

        // 3. Cập nhật trạng thái phiếu
        audit.setStatus(InventoryAudit.AuditStatus.APPROVED);
        auditRepository.save(audit);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã duyệt phiếu kiểm kê cho SKU: " + variant.getSku());
        return response;
    }

    @Transactional
    public Map<String, Object> rejectAudit(Long auditId, String adminUsername, String rejectReason) {
        InventoryAudit audit = auditRepository.findById(auditId)
                .orElseThrow(() -> new RuntimeException("Phiếu kiểm kê không tồn tại"));

        if (audit.getStatus() != InventoryAudit.AuditStatus.PENDING) {
            throw new RuntimeException("Chỉ có thể từ chối phiếu ở trạng thái CHỜ DUYỆT");
        }

        audit.setStatus(InventoryAudit.AuditStatus.REJECTED);
        if (rejectReason != null && !rejectReason.isEmpty()) {
            String updatedReason = audit.getReason() != null ? audit.getReason() + " | Từ chối: " + rejectReason
                    : "Từ chối: " + rejectReason;
            audit.setReason(updatedReason);
        }
        auditRepository.save(audit);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã từ chối phiếu kiểm kê");
        return response;
    }

    @Transactional
    public Map<String, Object> bulkApproveAudits(List<Long> auditIds, String adminUsername) {
        int count = 0;
        for (Long id : auditIds) {
            try {
                approveAudit(id, adminUsername);
                count++;
            } catch (Exception e) {
                log.error("Error approving audit {}: {}", id, e.getMessage());
            }
        }
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã duyệt thành công " + count + " phiếu");
        return response;
    }

    @Transactional
    public Map<String, Object> bulkRejectAudits(List<Long> auditIds, String adminUsername, String reason) {
        int count = 0;
        for (Long id : auditIds) {
            try {
                rejectAudit(id, adminUsername, reason);
                count++;
            } catch (Exception e) {
                log.error("Error rejecting audit {}: {}", id, e.getMessage());
            }
        }
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã từ chối " + count + " phiếu");
        return response;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAuditStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("pendingCount", auditRepository.countPendingAudits());

        Integer loss = auditRepository.sumNegativeDiscrepancyToday();
        stats.put("totalLossToday", loss != null ? Math.abs(loss) : 0);

        Integer surplus = auditRepository.sumPositiveDiscrepancyToday();
        stats.put("totalSurplusToday", surplus != null ? surplus : 0);

        stats.put("totalAuditsToday", auditRepository.countAuditsToday());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("stats", stats);
        return response;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getStaffList() {
        return userRepository.findAll().stream()
                .filter(u -> u.getRole() == User.Role.STAFF || u.getRole() == User.Role.ADMIN)
                .map(u -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", u.getId());
                    m.put("fullName", u.getFirstName() + " " + u.getLastName());
                    m.put("username", u.getUsername());
                    return m;
                })
                .collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> submitDraftAudits(List<Long> auditIds) {
        Map<String, Object> response = new HashMap<>();
        int count = 0;

        List<InventoryAudit> audits = auditRepository.findAllById(auditIds);
        for (InventoryAudit audit : audits) {
            if (audit.getStatus() == InventoryAudit.AuditStatus.DRAFT) {
                audit.setStatus(InventoryAudit.AuditStatus.PENDING);
                auditRepository.save(audit);
                count++;
            }
        }

        response.put("success", true);
        response.put("message", "Đã gửi " + count + " phiếu kiểm kê lên hệ thống chờ duyệt.");
        return response;
    }

    @Transactional
    public Map<String, Object> deleteDraftAudits(List<Long> auditIds) {
        Map<String, Object> response = new HashMap<>();
        int count = 0;

        List<InventoryAudit> audits = auditRepository.findAllById(auditIds);
        for (InventoryAudit audit : audits) {
            if (audit.getStatus() == InventoryAudit.AuditStatus.DRAFT) {
                auditRepository.delete(audit);
                count++;
            }
        }

        response.put("success", true);
        response.put("message", "Đã xóa " + count + " phiếu kiểm kê nháp.");
        return response;
    }

    // --- Private Mappers to avoid JSON recursion ---

    private Map<String, Object> mapVariantToDto(ProductVariant v) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", v.getId());
        dto.put("sku", v.getSku());
        dto.put("size", v.getSize());
        dto.put("color", v.getColor());
        dto.put("material", v.getMaterial());
        dto.put("stockQuantity", v.getStockQuantity());

        // Stock Status Logic
        String status = "IN_STOCK";
        if (v.getStockQuantity() <= 0) {
            status = "OUT_OF_STOCK";
        } else if (v.getProduct() != null && v.getStockQuantity() <= v.getProduct().getMinStockLevel()) {
            status = "LOW_STOCK";
        }
        dto.put("stockStatus", status);

        if (v.getProduct() != null) {
            Map<String, Object> pDto = new HashMap<>();
            pDto.put("id", v.getProduct().getId());
            pDto.put("name", v.getProduct().getName());
            pDto.put("imageUrl", v.getProduct().getImages().stream()
                    .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                    .findFirst()
                    .map(ProductImage::getImageUrl)
                    .orElse(v.getProduct().getImages().stream()
                            .findFirst()
                            .map(ProductImage::getImageUrl)
                            .orElse(null)));
            dto.put("product", pDto);
        }
        return dto;
    }

    private Map<String, Object> mapMovementToDto(InventoryMovement m) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", m.getId());
        dto.put("movementType", m.getMovementType());
        dto.put("quantity", m.getQuantity());
        dto.put("reason", m.getReason());
        dto.put("createdAt", m.getCreatedAt());

        if (m.getProduct() != null) {
            dto.put("product", Map.of("name", m.getProduct().getName()));
        }
        if (m.getVariant() != null) {
            dto.put("variant", Map.of("sku", m.getVariant().getSku()));
        }
        if (m.getStaff() != null) {
            dto.put("staff", Map.of("username", m.getStaff().getUsername()));
        }
        return dto;
    }

    private Map<String, Object> mapAuditToDto(InventoryAudit a) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", a.getId());
        dto.put("systemQuantity", a.getSystemQuantity());
        dto.put("actualQuantity", a.getActualQuantity());
        dto.put("discrepancy", a.getDiscrepancy());
        dto.put("reason", a.getReason());
        dto.put("status", a.getStatus());
        dto.put("createdAt", a.getCreatedAt());

        if (a.getStatus() != null) {
            dto.put("status", a.getStatus().name());
        }
        if (a.getProduct() != null) {
            dto.put("product", Map.of("name", a.getProduct().getName()));
        }
        if (a.getVariant() != null) {
            dto.put("variant", Map.of("sku", a.getVariant().getSku()));
        }
        if (a.getStaff() != null) {
            dto.put("staff", Map.of("username", a.getStaff().getUsername()));
        }
        return dto;
    }
}
