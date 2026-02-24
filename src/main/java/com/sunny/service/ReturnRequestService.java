package com.sunny.service;

import com.sunny.dto.CreateReturnRequestDTO;
import com.sunny.dto.ReturnRequestDTO;

import java.util.List;

public interface ReturnRequestService {
    ReturnRequestDTO createReturnRequest(Long userId, CreateReturnRequestDTO request);
    List<ReturnRequestDTO> getMyReturnRequests(Long userId);
    ReturnRequestDTO getReturnRequestByOrderId(Long orderId, Long userId);
    List<ReturnRequestDTO> getAllReturnRequests();
    ReturnRequestDTO approveReturnRequest(Long requestId, Long adminId, String adminNote);
    ReturnRequestDTO rejectReturnRequest(Long requestId, Long adminId, String adminNote);
    ReturnRequestDTO completeReturnRequest(Long requestId, Long adminId);
}
