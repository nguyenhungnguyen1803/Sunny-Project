package com.sunny.controller;

import com.sunny.dto.VoucherDTO;
import com.sunny.service.VoucherService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/vouchers")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class AdminVoucherController {

    private final VoucherService voucherService;

    @GetMapping("/{id}/usage")
    public ResponseEntity<List<com.sunny.dto.VoucherUsageDTO>> getVoucherUsage(@PathVariable Long id) {
        return ResponseEntity.ok(voucherService.getVoucherUsage(id));
    }

    @GetMapping
    public ResponseEntity<List<VoucherDTO>> getAllVouchers(@RequestParam(required = false) String search) {
        if (search != null) {
            return ResponseEntity.ok(voucherService.searchVouchers(search));
        }
        return ResponseEntity.ok(voucherService.getAllVouchers());
    }

    @GetMapping("/{id}")
    public ResponseEntity<VoucherDTO> getVoucherById(@PathVariable Long id) {
        return ResponseEntity.ok(voucherService.getVoucherById(id));
    }

    @PostMapping
    public ResponseEntity<VoucherDTO> createVoucher(@Valid @RequestBody VoucherDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(voucherService.createVoucher(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<VoucherDTO> updateVoucher(@PathVariable Long id, @Valid @RequestBody VoucherDTO dto) {
        return ResponseEntity.ok(voucherService.updateVoucher(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVoucher(@PathVariable Long id) {
        voucherService.deleteVoucher(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/toggle")
    public ResponseEntity<VoucherDTO> toggleVoucherStatus(@PathVariable Long id) {
        return ResponseEntity.ok(voucherService.toggleVoucherStatus(id));
    }
}
