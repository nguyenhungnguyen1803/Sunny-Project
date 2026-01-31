package com.sunny.controller;

import com.sunny.dto.CartItemDTO;
import com.sunny.entity.User;
import com.sunny.repository.UserRepository;
import com.sunny.service.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CartItemController {

    private final CartItemService cartItemService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getCart() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        List<CartItemDTO> cart = cartItemService.getCartByUserId(user.getId());
        return ResponseEntity.ok(Map.of("success", true, "cart", cart));
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> addToCart(@RequestBody Map<String, Object> payload) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        try {
            Long productId = Long.valueOf(payload.get("productId").toString());
            Long variantId = payload.get("variantId") != null ? Long.valueOf(payload.get("variantId").toString()) : null;
            Integer quantity = Integer.valueOf(payload.get("quantity").toString());

            CartItemDTO item = cartItemService.addToCart(user.getId(), productId, variantId, quantity);
            return ResponseEntity.ok(Map.of("success", true, "message", "Đã thêm vào giỏ hàng", "item", item));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/{id}/quantity")
    public ResponseEntity<Map<String, Object>> updateQuantity(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        try {
            Integer quantity = payload.get("quantity");
            CartItemDTO item = cartItemService.updateQuantity(user.getId(), id, quantity);
            return ResponseEntity.ok(Map.of("success", true, "message", "Cập nhật số lượng thành công", "item", item));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PutMapping("/{id}/variant")
    public ResponseEntity<Map<String, Object>> updateVariant(@PathVariable Long id, @RequestBody Map<String, Long> payload) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        try {
            Long variantId = payload.get("variantId");
            CartItemDTO item = cartItemService.updateVariant(user.getId(), id, variantId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Cập nhật phân loại thành công", "item", item));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> removeFromCart(@PathVariable Long id) {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        try {
            cartItemService.removeFromCart(user.getId(), id);
            return ResponseEntity.ok(Map.of("success", true, "message", "Đã xóa sản phẩm khỏi giỏ hàng"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @DeleteMapping("/clear")
    public ResponseEntity<Map<String, Object>> clearCart() {
        User user = getCurrentUser();
        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        cartItemService.clearCart(user.getId());
        return ResponseEntity.ok(Map.of("success", true, "message", "Đã làm trống giỏ hàng"));
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return null;
        }

        String identifier = auth.getName();
        return userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByGoogleId(identifier))
                .or(() -> userRepository.findByEmail(identifier))
                .orElse(null);
    }
}
