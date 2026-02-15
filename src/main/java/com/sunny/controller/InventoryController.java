package com.sunny.controller;

import com.sunny.service.InventoryService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import org.springframework.web.multipart.MultipartFile;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/staff/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
public class InventoryController {

    private final InventoryService inventoryService;

    @GetMapping
    public ResponseEntity<?> getInventory() {
        return ResponseEntity.ok(inventoryService.getInventory());
    }

    @GetMapping("/low-stock")
    public ResponseEntity<?> getLowStock() {
        return ResponseEntity.ok(inventoryService.getLowStock());
    }

    @PostMapping("/import")
    public ResponseEntity<?> importStock(Authentication authentication, @RequestBody Map<String, Object> request) {
        String username = authentication.getName();
        Long variantId = ((Number) request.get("variantId")).longValue();
        Integer quantity = (Integer) request.get("quantity");
        String reason = (String) request.get("reason");
        return ResponseEntity.ok(inventoryService.importStock(username, variantId, quantity, reason));
    }

    @PostMapping("/export")
    public ResponseEntity<?> exportStock(Authentication authentication, @RequestBody Map<String, Object> request) {
        String username = authentication.getName();
        Long variantId = ((Number) request.get("variantId")).longValue();
        Integer quantity = (Integer) request.get("quantity");
        String reason = (String) request.get("reason");
        return ResponseEntity.ok(inventoryService.exportStock(username, variantId, quantity, reason));
    }

    @PostMapping("/audit")
    public ResponseEntity<?> submitAudit(Authentication authentication, @RequestBody Map<String, Object> request) {
        String username = authentication.getName();
        Long variantId = ((Number) request.get("variantId")).longValue();
        Integer actualQuantity = (Integer) request.get("actualQuantity");
        String reason = (String) request.get("reason");
        return ResponseEntity.ok(inventoryService.submitAudit(username, variantId, actualQuantity, reason));
    }

    @PostMapping("/audit/import")
    public ResponseEntity<?> importAudit(Authentication authentication, @RequestParam("file") MultipartFile file) {
        String username = authentication.getName();
        return ResponseEntity.ok(inventoryService.importAuditExcel(username, file));
    }

    @PostMapping("/audit/export-template")
    public ResponseEntity<byte[]> exportAuditTemplate(@RequestBody List<Long> variantIds) throws IOException {
        byte[] content = inventoryService.exportAuditExcel(variantIds);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=KiemKe_" + System.currentTimeMillis() + ".xlsx")
                .contentType(
                        MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(content);
    }

    @PostMapping("/audit/submit")
    public ResponseEntity<?> submitDraftAudits(@RequestBody List<Long> auditIds) {
        return ResponseEntity.ok(inventoryService.submitDraftAudits(auditIds));
    }

    @DeleteMapping("/audit")
    public ResponseEntity<?> deleteDraftAudits(@RequestBody List<Long> auditIds) {
        return ResponseEntity.ok(inventoryService.deleteDraftAudits(auditIds));
    }

    @GetMapping("/movements")
    public ResponseEntity<?> getMovements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(inventoryService.getMovements(page, size));
    }

    @GetMapping("/audits")
    public ResponseEntity<?> getAudits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate startDate,
            @RequestParam(required = false) @org.springframework.format.annotation.DateTimeFormat(iso = org.springframework.format.annotation.DateTimeFormat.ISO.DATE) java.time.LocalDate endDate,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) Long staffId,
            @RequestParam(defaultValue = "false") boolean onlyDiscrepancy) {
        return ResponseEntity.ok(inventoryService.getAudits(page, size, search, startDate, endDate, status, staffId,
                onlyDiscrepancy));
    }

    @PostMapping("/audit/{id}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> approveAudit(Authentication authentication, @PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.approveAudit(id, authentication.getName()));
    }

    @PostMapping("/audit/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> rejectAudit(Authentication authentication, @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> request) {
        String reason = request != null ? request.get("reason") : null;
        return ResponseEntity.ok(inventoryService.rejectAudit(id, authentication.getName(), reason));
    }

    @PostMapping("/audit/bulk-approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bulkApprove(Authentication authentication, @RequestBody List<Long> ids) {
        return ResponseEntity.ok(inventoryService.bulkApproveAudits(ids, authentication.getName()));
    }

    @PostMapping("/audit/bulk-reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bulkReject(Authentication authentication, @RequestBody Map<String, Object> request) {
        @SuppressWarnings("unchecked")
        List<Long> ids = (List<Long>) request.get("ids");
        String reason = (String) request.get("reason");
        return ResponseEntity.ok(inventoryService.bulkRejectAudits(ids, authentication.getName(), reason));
    }

    @GetMapping("/audit/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getAuditStats() {
        return ResponseEntity.ok(inventoryService.getAuditStats());
    }

    @GetMapping("/audit/staff-list")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> getStaffList() {
        return ResponseEntity.ok(inventoryService.getStaffList());
    }
}
