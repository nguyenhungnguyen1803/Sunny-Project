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
    @PostMapping(consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> createReturnRequest(
            @RequestParam("orderId") Long orderId,
            @RequestParam("reason") String reason,
            @RequestParam(value = "customReason", required = false) String customReason,
            @RequestParam(value = "images", required = false) List<org.springframework.web.multipart.MultipartFile> images) {
        
        User user = authService.getCurrentUserEntity();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }
        try {
            CreateReturnRequestDTO request = new CreateReturnRequestDTO();
            request.setOrderId(orderId);
            request.setReason(reason);
            request.setCustomReason(customReason);
            
            List<String> imageUrls = new java.util.ArrayList<>();
            if (images != null) {
                for (org.springframework.web.multipart.MultipartFile file : images) {
                    if (!file.isEmpty()) {
                        String base64 = java.util.Base64.getEncoder().encodeToString(file.getBytes());
                        String contentType = file.getContentType();
                        if (contentType == null) contentType = "image/jpeg";
                        String dataUrl = "data:" + contentType + ";base64," + base64;
                        imageUrls.add(dataUrl);
                    }
                }
            }
            request.setImageUrls(imageUrls);

            ReturnRequestDTO result = returnRequestService.createReturnRequest(user.getId(), request);
            return ResponseEntity.ok(Map.of("success", true, "message", "Gửi yêu cầu trả hàng thành công! Vui lòng chờ admin xét duyệt.", "returnRequest", result));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage() != null ? e.getMessage() : "Lỗi hệ thống: " + e.getClass().getSimpleName()));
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
                Map<String, Object> response = new java.util.HashMap<>();
                response.put("success", true);
                response.put("returnRequest", null);
                return ResponseEntity.ok(response);
            }
            return ResponseEntity.ok(Map.of("success", true, "returnRequest", rr));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("success", false, "message", e.getMessage() != null ? e.getMessage() : "Internal Server Error"));
        }
    }

    @ExceptionHandler(org.springframework.web.multipart.MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxSizeException(org.springframework.web.multipart.MaxUploadSizeExceededException exc) {
        return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Kích thước ảnh quá lớn! Vui lòng chọn ảnh nhỏ hơn (tối đa 50MB)."));
    }
}
