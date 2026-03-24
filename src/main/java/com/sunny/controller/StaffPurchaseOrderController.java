package com.sunny.controller;

import com.sunny.dto.InspectPurchaseOrderRequest;
import com.sunny.dto.PurchaseOrderDTO;
import com.sunny.service.PurchaseOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/staff/purchase-orders")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('STAFF', 'ADMIN')")
@CrossOrigin(origins = "*")
public class StaffPurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    @GetMapping
    public ResponseEntity<List<PurchaseOrderDTO>> getAllPurchaseOrders(
            @RequestParam(required = false) String poNumber,
            @RequestParam(required = false) Long supplierId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String status) {

        if (poNumber == null && supplierId == null && startDate == null && endDate == null && status == null) {
            return ResponseEntity.ok(purchaseOrderService.getAllPurchaseOrders());
        }

        return ResponseEntity.ok(
                purchaseOrderService.getPurchaseOrdersWithFilters(poNumber, supplierId, startDate, endDate, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderDTO> getPurchaseOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrderById(id));
    }

    @PostMapping("/{id}/receive")
    public ResponseEntity<PurchaseOrderDTO> receivePurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.receivePurchaseOrder(id));
    }

    @PostMapping("/{id}/inspect")
    public ResponseEntity<PurchaseOrderDTO> inspectPurchaseOrder(
            @PathVariable Long id,
            @RequestBody InspectPurchaseOrderRequest request) {
        return ResponseEntity.ok(purchaseOrderService.inspectPurchaseOrder(id, request));
    }

    @PostMapping("/{id}/confirm")
    public ResponseEntity<PurchaseOrderDTO> confirmPurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.confirmPurchaseOrder(id));
    }
}
