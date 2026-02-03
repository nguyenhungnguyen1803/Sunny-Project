package com.sunny.service.impl;

import com.sunny.dto.CartItemDTO;
import com.sunny.entity.CartItem;
import com.sunny.entity.Product;
import com.sunny.entity.ProductImage;
import com.sunny.entity.ProductVariant;
import com.sunny.entity.User;
import com.sunny.repository.CartItemRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.ProductVariantRepository;
import com.sunny.repository.UserRepository;
import com.sunny.service.CartItemService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class CartItemServiceImpl implements CartItemService {

    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public List<CartItemDTO> getCartByUserId(Long userId) {
        return cartItemRepository.findByUserId(userId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CartItemDTO addToCart(Long userId, Long productId, Long variantId, Integer quantity) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        
        ProductVariant variant = null;
        if (variantId != null) {
            variant = productVariantRepository.findById(variantId)
                    .orElseThrow(() -> new RuntimeException("Variant not found"));
        }

        // Check if item already exists in cart
        Optional<CartItem> existingItem;
        if (variant != null) {
            existingItem = cartItemRepository.findByUserIdAndProductIdAndProductVariantId(userId, productId, variantId);
        } else {
            existingItem = cartItemRepository.findByUserIdAndProductIdAndProductVariantIsNull(userId, productId);
        }

        CartItem cartItem;
        if (existingItem.isPresent()) {
            cartItem = existingItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
        } else {
            cartItem = new CartItem();
            cartItem.setUser(user);
            cartItem.setProduct(product);
            cartItem.setProductVariant(variant);
            cartItem.setQuantity(quantity);
        }

        validateStock(cartItem);
        return convertToDTO(cartItemRepository.save(cartItem));
    }

    @Override
    public CartItemDTO updateQuantity(Long userId, Long cartItemId, Integer quantity) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        if (!cartItem.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        cartItem.setQuantity(quantity);
        validateStock(cartItem);
        return convertToDTO(cartItemRepository.save(cartItem));
    }

    @Override
    public CartItemDTO updateVariant(Long userId, Long cartItemId, Long variantId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        if (!cartItem.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        ProductVariant newVariant = productVariantRepository.findById(variantId)
                .orElseThrow(() -> new RuntimeException("Variant not found"));
        
        // Before updating, check if another item with same variant exists
        Optional<CartItem> duplicateItem = cartItemRepository.findByUserIdAndProductIdAndProductVariantId(
                userId, cartItem.getProduct().getId(), variantId);
        
        if (duplicateItem.isPresent() && !duplicateItem.get().getId().equals(cartItemId)) {
            // Merge into duplicate item
            CartItem existing = duplicateItem.get();
            existing.setQuantity(existing.getQuantity() + cartItem.getQuantity());
            validateStock(existing);
            cartItemRepository.delete(cartItem);
            return convertToDTO(cartItemRepository.save(existing));
        }

        cartItem.setProductVariant(newVariant);
        validateStock(cartItem);
        return convertToDTO(cartItemRepository.save(cartItem));
    }

    @Override
    public void removeFromCart(Long userId, Long cartItemId) {
        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));
        
        if (!cartItem.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }
        
        cartItemRepository.delete(cartItem);
    }

    @Override
    public void clearCart(Long userId) {
        cartItemRepository.deleteByUserId(userId);
    }

    private void validateStock(CartItem cartItem) {
        int availableStock;
        if (cartItem.getProductVariant() != null) {
            availableStock = cartItem.getProductVariant().getStockQuantity();
        } else {
            availableStock = cartItem.getProduct().getStockQuantity();
        }

        if (cartItem.getQuantity() > availableStock) {
            throw new RuntimeException("Số lượng trong kho không đủ. Còn lại: " + availableStock);
        }
    }

    private CartItemDTO convertToDTO(CartItem entity) {
        CartItemDTO dto = new CartItemDTO();
        dto.setId(entity.getId());
        dto.setProductId(entity.getProduct().getId());
        dto.setProductVariantId(entity.getProductVariant() != null ? entity.getProductVariant().getId() : null);
        dto.setName(entity.getProduct().getName());
        dto.setQuantity(entity.getQuantity());
        dto.setProductSlug(entity.getProduct().getSlug());
        
        // Prices, Size, Color from Variant if exists, else from Product
        if (entity.getProductVariant() != null) {
            ProductVariant v = entity.getProductVariant();
            dto.setPrice(v.getPrice() != null ? v.getPrice() : entity.getProduct().getPrice());
            // Fallback to product sale price if variant has no sale price
            dto.setSalePrice(v.getSalePrice() != null ? v.getSalePrice() : entity.getProduct().getSalePrice());
            dto.setSize(v.getSize());
            dto.setColor(v.getColor());
            dto.setStockQuantity(v.getStockQuantity());
        } else {
            dto.setPrice(entity.getProduct().getPrice());
            dto.setSalePrice(entity.getProduct().getSalePrice());
            dto.setStockQuantity(entity.getProduct().getStockQuantity());
        }

        // Get primary image or first image
        String imageUrl = entity.getProduct().getImages().stream()
                .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                .findFirst()
                .map(ProductImage::getImageUrl)
                .orElse(entity.getProduct().getImages().stream()
                        .findFirst()
                        .map(ProductImage::getImageUrl)
                        .orElse(null));
        dto.setImageUrl(imageUrl);

        return dto;
    }
}
