package com.sunny.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrderRequest {

    /** Khi đặt từ giỏ hàng: danh sách cart_item id. Khi null/empty có thể dùng buyNowItems. */
    private List<Long> cartItemIds;

    /** Khi "Mua ngay" 1 sản phẩm: 1 phần tử [productId, variantId, quantity]. */
    private List<BuyNowItem> buyNowItems;

    /** Id địa chỉ đã lưu (addresses). Nếu null thì dùng shippingName, shippingPhone, shippingAddressText. */
    private Long addressId;

    /** Tên người nhận (bắt buộc nếu không dùng addressId). */
    private String shippingName;
    /** SĐT người nhận (bắt buộc nếu không dùng addressId). */
    private String shippingPhone;
    /** Địa chỉ giao hàng đầy đủ (bắt buộc nếu không dùng addressId). */
    private String shippingAddressText;

    /** COD hoặc VNPAY (Internet Banking). */
    private String paymentMethod;

    private String note;
    /** Mã giảm giá (tùy chọn, xử lý sau). */
    private String voucherCode;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BuyNowItem {
        private Long productId;
        private Long productVariantId;
        private Integer quantity;
    }
}
