package com.sunny.service;

import com.sunny.dto.CartItemDTO;
import java.util.List;

public interface CartItemService {
    List<CartItemDTO> getCartByUserId(Long userId);
    CartItemDTO addToCart(Long userId, Long productId, Long variantId, Integer quantity);
    CartItemDTO updateQuantity(Long userId, Long cartItemId, Integer quantity);
    CartItemDTO updateVariant(Long userId, Long cartItemId, Long variantId);
    void removeFromCart(Long userId, Long cartItemId);
    void clearCart(Long userId);
}
