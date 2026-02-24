package com.sunny.controller;

import com.sunny.dto.CreateReturnRequestDTO;
import com.sunny.dto.ReturnRequestDTO;
import com.sunny.entity.User;
import com.sunny.service.AuthService;
import com.sunny.service.ReturnRequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users/return-requests")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ReturnRequestController {

    private final ReturnRequestService returnRequestService;
    private final AuthService authService;

    /**
     * Khách hàng tạo yêu cầu trả hàng
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> createReturnRequest(@RequestBody CreateReturnRequestDTO request) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            ReturnRequestDTO result = returnRequestService.createReturnRequest(user.getId(), request);
            return ResponseEntity.ok(Map.of("success", true, "message", "Gửi yêu cầu trả hàng thành công! Vui lòng chờ admin xét duyệt.", "returnRequest", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    /**
     * Khách hàng xem danh sách yêu cầu trả hàng của mình
     */
    @GetMapping
    public ResponseEntity<Map<String, Object>> getMyReturnRequests() {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        List<ReturnRequestDTO> list = returnRequestService.getMyReturnRequests(user.getId());
        return ResponseEntity.ok(Map.of("success", true, "returnRequests", list));
    }

    /**
     * Khách hàng xem trạng thái yêu cầu trả hàng của 1 đơn hàng cụ thể
     */
    @GetMapping("/order/{orderId}")
    public ResponseEntity<Map<String, Object>> getReturnRequestByOrder(@PathVariable Long orderId) {
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            ReturnRequestDTO rr = returnRequestService.getReturnRequestByOrderId(orderId, user.getId());
            if (rr == null) {
                return ResponseEntity.ok(Map.of("success", true, "returnRequest", (Object) null));
            }
            return ResponseEntity.ok(Map.of("success", true, "returnRequest", rr));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}
