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
    private final ProductRepository productRepository;
    private final InventoryMovementRepository movementRepository;
    private final InventoryAuditRepository auditRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final OrderRepository orderRepository;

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

            // We need to find column indexes for SKU, Actual Quantity, and Note
            int skuIdx = -1;
            int actualQtyIdx = -1;
            int noteIdx = -1;
            Row headerRow = null;

            // Scan first 15 rows to find the header row
            for (int i = 0; i < 15; i++) {
                Row row = sheet.getRow(i);
                if (row == null) continue;
                
                for (Cell cell : row) {
                    if (cell.getCellType() == CellType.STRING) {
                        String header = cell.getStringCellValue().trim();
                        if (header.equalsIgnoreCase("SKU")) skuIdx = cell.getColumnIndex();
                        else if (header.contains("Số Lượng Thực Tế")) actualQtyIdx = cell.getColumnIndex();
                        else if (header.equalsIgnoreCase("Ghi Chú")) noteIdx = cell.getColumnIndex();
                    }
                }
                
                if (skuIdx != -1 && actualQtyIdx != -1) {
                    headerRow = row;
                    break;
                } else {
                    // Reset if we didn't find both required columns in this row
                    skuIdx = -1;
                    actualQtyIdx = -1;
                    noteIdx = -1;
                }
            }

            if (headerRow == null) {
                response.put("success", false);
                response.put("message", "Không tìm thấy dòng tiêu đề có cột SKU và Số Lượng Thực Tế");
                return response;
            }

            for (Row row : sheet) {
                if (row.getRowNum() <= headerRow.getRowNum())
                    continue; // Skip header and anything above it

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
            java.time.LocalDate endDateValue, String statusStr, Long staffId, boolean onlyDiscrepancy) {
        java.time.LocalDateTime startDateTime = startDateValue != null ? startDateValue.atStartOfDay() : null;
        java.time.LocalDateTime endDateTime = endDateValue != null ? endDateValue.atTime(23, 59, 59) : null;

        InventoryAudit.AuditStatus status = null;
        if (statusStr != null && !statusStr.equals("ALL")) {
            try {
                status = InventoryAudit.AuditStatus.valueOf(statusStr);
            } catch (IllegalArgumentException e) {
                // Ignore invalid status
            }
        }

        Page<InventoryAudit> auditsPage = auditRepository.findAllWithFilters(
                search, startDateTime, endDateTime, status, staffId, onlyDiscrepancy, PageRequest.of(page, size));

        List<Map<String, Object>> auditData = auditsPage.getContent().stream()
                .map(this::mapAuditToDto)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("audits", auditData);
        response.put("totalElements", auditsPage.getTotalElements());
        response.put("totalPages", auditsPage.getTotalPages());
        return response;
    }

    @Transactional
    public Map<String, Object> approveAudit(Long id) {
        InventoryAudit audit = auditRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Phiếu kiểm kê không tồn tại"));

        if (audit.getStatus() != InventoryAudit.AuditStatus.PENDING) {
            throw new RuntimeException("Phiếu không ở trạng thái chờ duyệt");
        }

        // Apply changes to stock
        ProductVariant variant = audit.getVariant();
        variant.setStockQuantity(audit.getActualQuantity());
        variantRepository.save(variant);

        // Record movement
        InventoryMovement movement = InventoryMovement.builder()
                .product(variant.getProduct())
                .variant(variant)
                .movementType(audit.getDiscrepancy() >= 0 ? InventoryMovement.MovementType.IMPORT
                        : InventoryMovement.MovementType.EXPORT)
                .quantity(Math.abs(audit.getDiscrepancy()))
                .reason("Kiểm kê khớp: " + audit.getReason())
                .staff(audit.getStaff())
                .build();
        movementRepository.save(movement);

        audit.setStatus(InventoryAudit.AuditStatus.APPROVED);
        auditRepository.save(audit);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã phê duyệt phiếu kiểm kê");
        return response;
    }

    @Transactional
    public Map<String, Object> rejectAudit(Long id, String reason) {
        InventoryAudit audit = auditRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Phiếu kiểm kê không tồn tại"));

        if (audit.getStatus() != InventoryAudit.AuditStatus.PENDING) {
            throw new RuntimeException("Phiếu không ở trạng thái chờ duyệt");
        }

        audit.setStatus(InventoryAudit.AuditStatus.REJECTED);
        if (reason != null && !reason.isEmpty()) {
            audit.setReason((audit.getReason() != null ? audit.getReason() + " | " : "") + "Lý do từ chối: " + reason);
        }
        auditRepository.save(audit);

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã từ chối phiếu kiểm kê");
        return response;
    }

    @Transactional
    public Map<String, Object> bulkApprove(List<Long> ids) {
        for (Long id : ids) {
            approveAudit(id);
        }
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã phê duyệt " + ids.size() + " phiếu kiểm kê");
        return response;
    }

    @Transactional
    public Map<String, Object> bulkReject(List<Long> ids, String reason) {
        for (Long id : ids) {
            rejectAudit(id, reason);
        }
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Đã từ chối " + ids.size() + " phiếu kiểm kê");
        return response;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getAuditStats() {
        java.time.LocalDateTime startOfDay = java.time.LocalDate.now().atStartOfDay();
        java.time.LocalDateTime endOfDay = java.time.LocalDate.now().atTime(23, 59, 59);

        List<InventoryAudit> allAudits = auditRepository.findAll();

        long pendingCount = allAudits.stream()
                .filter(a -> a.getStatus() == InventoryAudit.AuditStatus.PENDING)
                .count();

        List<InventoryAudit> todayAudits = allAudits.stream()
                .filter(a -> a.getCreatedAt() != null && a.getCreatedAt().isAfter(startOfDay)
                        && a.getCreatedAt().isBefore(endOfDay))
                .collect(Collectors.toList());

        int totalLossToday = todayAudits.stream()
                .filter(a -> a.getDiscrepancy() < 0)
                .mapToInt(a -> Math.abs(a.getDiscrepancy()))
                .sum();

        int totalSurplusToday = todayAudits.stream()
                .filter(a -> a.getDiscrepancy() > 0)
                .mapToInt(a -> a.getDiscrepancy())
                .sum();

        List<Order> todayOrders = orderRepository.findByStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
                Order.Status.DELIVERED, startOfDay, endOfDay);
        int totalSoldToday = todayOrders.stream()
                .flatMap(o -> o.getItems().stream())
                .mapToInt(OrderItem::getQuantity)
                .sum();

        Map<String, Object> stats = new HashMap<>();
        stats.put("pendingCount", pendingCount);
        stats.put("totalLossToday", totalLossToday);
        stats.put("totalSurplusToday", totalSurplusToday);
        stats.put("totalSoldToday", totalSoldToday);
        stats.put("totalAuditsToday", todayAudits.size());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("stats", stats);
        return response;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getStaffList() {
        // Return unique staff who have performed audits
        return auditRepository.findAll().stream()
                .map(InventoryAudit::getStaff)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .map(s -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", s.getId());
                    map.put("fullName", (s.getFirstName() != null ? s.getFirstName() + " " : "")
                            + (s.getLastName() != null ? s.getLastName() : ""));
                    map.put("username", s.getUsername());
                    return map;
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

        if (count > 0) {
            notificationService.createNotificationForAdmins(
                    "Báo cáo kiểm kê chờ duyệt",
                    "Có " + count + " dòng kiểm kê mới đã được nhân viên gửi lên. Vui lòng kiểm tra và phê duyệt.",
                    "INVENTORY_AUDIT_PENDING",
                    "/admin/inventory-audit");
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

    @Transactional
    public void updateStockForOrder(Order order, boolean isReducing) {
        log.info("{} stock for order #{}", isReducing ? "Reducing" : "Restoring", order.getOrderNumber());
        
        // Get current authenticated user for movement records
        User staff = null;
        try {
            org.springframework.security.core.Authentication auth = 
                org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated()) {
                staff = userRepository.findByEmail(auth.getName()).orElse(null);
            }
        } catch (Exception e) {
            log.warn("Could not determine current user for inventory movement: {}", e.getMessage());
        }

        java.util.Set<Product> productsToUpdateTotal = new java.util.HashSet<>();

        for (OrderItem item : order.getItems()) {
            int quantityAdjust = isReducing ? -item.getQuantity() : item.getQuantity();
            int movementQuantity = item.getQuantity();
            
            if (item.getProductVariant() != null) {
                ProductVariant variant = item.getProductVariant();
                variant.setStockQuantity(variant.getStockQuantity() + quantityAdjust);
                variantRepository.save(variant);
                productsToUpdateTotal.add(variant.getProduct());
                
                // Record movement
                createMovement(order, variant.getProduct(), variant, isReducing, movementQuantity, staff);
            } else if (item.getProduct() != null) {
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + quantityAdjust);
                productRepository.save(product);
                
                // Record movement
                createMovement(order, product, null, isReducing, movementQuantity, staff);
            }
        }

        // Synchronize total stock for products with variants
        for (Product product : productsToUpdateTotal) {
            Integer totalStock = variantRepository.sumStockByProductId(product.getId());
            product.setStockQuantity(totalStock != null ? totalStock : 0);
            productRepository.save(product);
        }
    }

    private void createMovement(Order order, Product product, ProductVariant variant, 
                               boolean isReducing, int quantity, User staff) {
        String reason = (isReducing ? "Xuất kho cho đơn hàng #" : "Hoàn kho từ đơn hàng #") + order.getOrderNumber();
        InventoryMovement movement = InventoryMovement.builder()
                .product(product)
                .variant(variant)
                .movementType(isReducing ? InventoryMovement.MovementType.EXPORT : InventoryMovement.MovementType.IMPORT)
                .quantity(quantity)
                .reason(reason)
                .staff(staff)
                .build();
        movementRepository.save(movement);
    }

    @Transactional(readOnly = true)
    public List<com.sunny.dto.SoldVariantDTO> getSoldVariants(java.time.LocalDateTime startDate, java.time.LocalDateTime endDate) {
        List<Order> orders = orderRepository.findByStatusAndCreatedAtBetweenOrderByCreatedAtDesc(
                Order.Status.DELIVERED, startDate, endDate);

        Map<Long, com.sunny.dto.SoldVariantDTO> variantMap = new HashMap<>();

        for (Order order : orders) {
            for (OrderItem item : order.getItems()) {
                if (item.getProductVariant() != null) {
                    ProductVariant variant = item.getProductVariant();
                    com.sunny.dto.SoldVariantDTO dto = variantMap.get(variant.getId());
                    if (dto == null) {
                        dto = com.sunny.dto.SoldVariantDTO.builder()
                                .variantId(variant.getId())
                                .productName(variant.getProduct().getName())
                                .sku(variant.getSku())
                                .size(variant.getSize())
                                .color(variant.getColor())
                                .totalQuantitySold(0)
                                .lastSoldAt(order.getCreatedAt())
                                .orders(new ArrayList<>())
                                .build();
                        variantMap.put(variant.getId(), dto);
                    }
                    
                    dto.setTotalQuantitySold(dto.getTotalQuantitySold() + item.getQuantity());
                    
                    if (order.getCreatedAt().isAfter(dto.getLastSoldAt())) {
                        dto.setLastSoldAt(order.getCreatedAt());
                    }

                    dto.getOrders().add(com.sunny.dto.SoldVariantOrderDTO.builder()
                            .orderId(order.getId())
                            .orderNumber(order.getOrderNumber())
                            .createdAt(order.getCreatedAt())
                            .quantity(item.getQuantity())
                            .status(order.getStatus().name())
                            .build());
                }
            }
        }

        List<com.sunny.dto.SoldVariantDTO> result = new ArrayList<>(variantMap.values());
        result.sort((a, b) -> b.getLastSoldAt().compareTo(a.getLastSoldAt()));
        return result;
    }

    @Transactional(readOnly = true)
    public byte[] exportSoldVariantsExcel(java.time.LocalDateTime startDate, java.time.LocalDateTime endDate) throws IOException {
        List<com.sunny.dto.SoldVariantDTO> soldVariants = getSoldVariants(startDate, endDate);

        try (Workbook workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("San_Pham_Da_Ban");

            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);
            headerStyle.setFillForegroundColor(IndexedColors.GREY_25_PERCENT.getIndex());
            headerStyle.setFillPattern(FillPatternType.SOLID_FOREGROUND);

            Row headerRow = sheet.createRow(0);
            String[] headers = { "STT", "Sản Phẩm", "SKU", "Phân Loại", "SL Đã Bán", "Ngày Bán Gần Nhất" };
            for (int i = 0; i < headers.length; i++) {
                Cell cell = headerRow.createCell(i);
                cell.setCellValue(headers[i]);
                cell.setCellStyle(headerStyle);
            }

            int rowNum = 1;
            for (com.sunny.dto.SoldVariantDTO dto : soldVariants) {
                Row row = sheet.createRow(rowNum++);
                row.createCell(0).setCellValue(rowNum - 1);
                row.createCell(1).setCellValue(dto.getProductName());
                row.createCell(2).setCellValue(dto.getSku());
                
                String variantInfo = "";
                if (dto.getSize() != null) variantInfo += dto.getSize() + " ";
                if (dto.getColor() != null) variantInfo += dto.getColor();
                row.createCell(3).setCellValue(variantInfo.trim());
                
                row.createCell(4).setCellValue(dto.getTotalQuantitySold());
                
                if (dto.getLastSoldAt() != null) {
                    java.time.format.DateTimeFormatter formatter = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
                    row.createCell(5).setCellValue(dto.getLastSoldAt().format(formatter));
                } else {
                    row.createCell(5).setCellValue("");
                }
            }

            for (int i = 0; i < headers.length; i++) {
                sheet.autoSizeColumn(i);
            }

            ByteArrayOutputStream out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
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
