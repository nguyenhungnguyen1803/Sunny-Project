package com.sunny.controller;

import com.sunny.dto.ReturnRequestDTO;
import com.sunny.entity.User;
import com.sunny.service.AuthService;
import com.sunny.service.ReturnRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/return-requests")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AdminReturnRequestController {

    private final ReturnRequestService returnRequestService;
    private final AuthService authService;

    /**
     * Admin xem tất cả yêu cầu trả hàng
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getAllReturnRequests() {
        List<ReturnRequestDTO> list = returnRequestService.getAllReturnRequests();
        return ResponseEntity.ok(Map.of("success", true, "returnRequests", list));
    }

    /**
     * Admin duyệt yêu cầu trả hàng
     */
    @PutMapping("/{id}/approve")
    public ResponseEntity<Map<String, Object>> approve(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        User admin = authService.getCurrentUserEntity();
        if (admin == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            String adminNote = body != null ? body.get("adminNote") : null;
            ReturnRequestDTO result = returnRequestService.approveReturnRequest(id, admin.getId(), adminNote);
            return ResponseEntity.ok(Map.of("success", true, "message", "Đã duyệt yêu cầu trả hàng!", "returnRequest", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Admin từ chối yêu cầu trả hàng
     */
    @PutMapping("/{id}/reject")
    public ResponseEntity<Map<String, Object>> reject(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        User admin = authService.getCurrentUserEntity();
        if (admin == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            String adminNote = body != null ? body.get("adminNote") : null;
            ReturnRequestDTO result = returnRequestService.rejectReturnRequest(id, admin.getId(), adminNote);
            return ResponseEntity.ok(Map.of("success", true, "message", "Đã từ chối yêu cầu trả hàng!", "returnRequest", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Admin xác nhận hoàn thành (sau khi đã nhận hàng và hoàn tiền)
     */
    @PutMapping("/{id}/complete")
    public ResponseEntity<Map<String, Object>> complete(@PathVariable Long id) {
        User admin = authService.getCurrentUserEntity();
        if (admin == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            ReturnRequestDTO result = returnRequestService.completeReturnRequest(id, admin.getId());
            return ResponseEntity.ok(Map.of("success", true, "message", "Hoàn tất trả hàng/hoàn tiền!", "returnRequest", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
