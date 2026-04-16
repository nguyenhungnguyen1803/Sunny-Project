package com.sunny.service;

import com.sunny.dto.CancelOrderRequest;
import com.sunny.dto.CreateOrderRequest;
import com.sunny.dto.OrderDetailDTO;

public interface OrderService {
    /**
     * Tạo đơn hàng từ giỏ hàng (cartItemIds) hoặc từ Mua ngay (buyNowItems).
     * Nếu dùng cartItemIds thì sau khi tạo đơn sẽ xóa các cart item tương ứng.
     */
    OrderDetailDTO createOrder(Long userId, CreateOrderRequest request);

    OrderDetailDTO cancelOrder(Long userId, Long orderId, CancelOrderRequest request);
    
    void updateStatus(Long orderId, com.sunny.entity.Order.Status newStatus);

    OrderDetailDTO getOrderDetailByNumber(Long userId, String orderNumber);
}
