package com.sunny.service.impl;

import com.sunny.dto.CancelOrderRequest;
import com.sunny.dto.CreateOrderRequest;
import com.sunny.dto.OrderDetailDTO;
import com.sunny.dto.OrderItemDTO;
import com.sunny.entity.*;
import com.sunny.repository.*;
import com.sunny.service.OrderService;
import com.sunny.entity.VoucherUsage;
import com.sunny.repository.VoucherUsageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartItemRepository cartItemRepository;
    private final AddressRepository addressRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final PaymentRepository paymentRepository;
    private final VoucherRepository voucherRepository;
    private final com.sunny.repository.VoucherUsageRepository voucherUsageRepository;
    private final com.sunny.service.VoucherService voucherService;
    private final com.sunny.service.NotificationService notificationService;
    private final com.sunny.service.EmailService emailService;
    private final com.sunny.service.SystemConfigService systemConfigService;
    private final com.sunny.service.InventoryService inventoryService;

    @Override
    @Transactional
    public OrderDetailDTO createOrder(Long userId, CreateOrderRequest request) {
        try {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy người dùng!"));

            // 1) Xây dòng đơn hàng (productName, sku, size, color, quantity, price,
            // totalPrice)
            List<OrderLine> lines = new ArrayList<>();
            List<Long> cartItemIdsToRemove = new ArrayList<>();

            if (request.getCartItemIds() != null && !request.getCartItemIds().isEmpty()) {
                List<CartItem> cartItems = cartItemRepository.findByUserId(userId).stream()
                        .filter(ci -> request.getCartItemIds().contains(ci.getId()))
                        .collect(Collectors.toList());
                if (cartItems.isEmpty()) {
                    throw new RuntimeException("Không có sản phẩm nào trong giỏ để đặt hàng!");
                }
                for (CartItem ci : cartItems) {
                    BigDecimal unitPrice = getUnitPrice(ci.getProduct(), ci.getProductVariant());
                    int qty = ci.getQuantity();
                    String name = ci.getProduct().getName();
                    String sku = ci.getProductVariant() != null ? ci.getProductVariant().getSku()
                            : ci.getProduct().getSku();
                    String size = ci.getProductVariant() != null ? ci.getProductVariant().getSize() : null;
                    String color = ci.getProductVariant() != null ? ci.getProductVariant().getColor() : null;
                    lines.add(
                            new OrderLine(ci.getProduct(), ci.getProductVariant(), name, sku, size, color, qty,
                                    unitPrice));
                    cartItemIdsToRemove.add(ci.getId());
                }
            } else if (request.getBuyNowItems() != null && !request.getBuyNowItems().isEmpty()) {
                for (CreateOrderRequest.BuyNowItem b : request.getBuyNowItems()) {
                    Product product = productRepository.findById(b.getProductId())
                            .orElseThrow(() -> new RuntimeException("Không tìm thấy sản phẩm: " + b.getProductId()));
                    ProductVariant variant = null;
                    if (b.getProductVariantId() != null) {
                        variant = productVariantRepository.findById(b.getProductVariantId())
                                .orElseThrow(() -> new RuntimeException("Không tìm thấy phân loại sản phẩm!"));
                        if (!variant.getProduct().getId().equals(product.getId())) {
                            throw new RuntimeException("Phân loại không thuộc sản phẩm!");
                        }
                    }
                    BigDecimal unitPrice = getUnitPrice(product, variant);
                    int qty = b.getQuantity() != null && b.getQuantity() > 0 ? b.getQuantity() : 1;
                    String name = product.getName();
                    String sku = variant != null ? variant.getSku() : product.getSku();
                    String size = variant != null ? variant.getSize() : null;
                    String color = variant != null ? variant.getColor() : null;
                    lines.add(new OrderLine(product, variant, name, sku, size, color, qty, unitPrice));
                }
            } else {
                throw new RuntimeException("Vui lòng chọn sản phẩm từ giỏ hàng hoặc Mua ngay!");
            }

            if (lines.isEmpty()) {
                throw new RuntimeException("Không có sản phẩm nào để đặt hàng!");
            }

            // 2) Địa chỉ giao hàng
            String shippingAddressText;
            String shippingName;
            String shippingPhone;
            if (request.getAddressId() != null) {
                Address addr = addressRepository.findById(request.getAddressId())
                        .orElseThrow(() -> new RuntimeException("Không tìm thấy địa chỉ!"));
                if (!addr.getUser().getId().equals(userId)) {
                    throw new RuntimeException("Địa chỉ không thuộc tài khoản của bạn!");
                }
                shippingName = addr.getRecipientName();
                shippingPhone = addr.getPhone();
                shippingAddressText = formatAddress(addr);
            } else {
                shippingName = request.getShippingName();
                shippingPhone = request.getShippingPhone();
                shippingAddressText = request.getShippingAddressText();
                if (shippingName == null || shippingName.trim().isEmpty()
                        || shippingPhone == null || shippingPhone.trim().isEmpty()
                        || shippingAddressText == null || shippingAddressText.trim().isEmpty()) {
                    throw new RuntimeException("Vui lòng nhập đầy đủ tên, SĐT và địa chỉ giao hàng!");
                }
            }

            // 3) Tiền: subtotal, shipping, discount (stub 0), total
            BigDecimal subtotal = BigDecimal.ZERO;
            for (OrderLine line : lines) {
                subtotal = subtotal.add(line.unitPrice.multiply(BigDecimal.valueOf(line.quantity)));
            }
            subtotal = subtotal.setScale(2, RoundingMode.HALF_UP);

            // Dynamically load shipping configs
            String freeShippingEnabledStr = systemConfigService.getConfigValue("shipping", "freeShippingEnabled",
                    "true");
            boolean freeShippingEnabled = "true".equalsIgnoreCase(freeShippingEnabledStr);

            BigDecimal defaultFee = new BigDecimal(
                    systemConfigService.getConfigValue("shipping", "defaultFee", "30000"));
            BigDecimal freeThreshold = new BigDecimal(
                    systemConfigService.getConfigValue("shipping", "freeThreshold", "500000"));

            BigDecimal shippingFee = defaultFee;
            if (freeShippingEnabled && subtotal.compareTo(freeThreshold) >= 0) {
                shippingFee = BigDecimal.ZERO;
            }

            BigDecimal discountAmount = BigDecimal.ZERO;
            Voucher appliedVoucher = null;
            if (request.getVoucherCode() != null && !request.getVoucherCode().isBlank()) {
                // Lock the voucher row for update to prevent race conditions
                appliedVoucher = voucherRepository.findByCodeWithLock(request.getVoucherCode())
                        .orElseThrow(() -> new RuntimeException("Mã voucher không hợp lệ!"));

                // Validate strict logic with the locked entity
                voucherService.validateVoucherLogic(appliedVoucher, subtotal, userId);

                // Calculate discount
                if (appliedVoucher.getDiscountType() == Voucher.DiscountType.PERCENTAGE) {
                    discountAmount = subtotal.multiply(appliedVoucher.getDiscountValue().divide(new BigDecimal("100")));
                    if (appliedVoucher.getMaxDiscountAmount() != null
                            && discountAmount.compareTo(appliedVoucher.getMaxDiscountAmount()) > 0) {
                        discountAmount = appliedVoucher.getMaxDiscountAmount();
                    }
                } else {
                    discountAmount = appliedVoucher.getDiscountValue();
                }
                if (discountAmount.compareTo(subtotal) > 0) {
                    discountAmount = subtotal;
                }
                discountAmount = discountAmount.setScale(2, RoundingMode.HALF_UP);
            }

            BigDecimal totalAmount = subtotal.add(shippingFee).subtract(discountAmount).setScale(2,
                    RoundingMode.HALF_UP);

            // 4) Payment method
            Order.PaymentMethod paymentMethod = Order.PaymentMethod.COD;
            if (request.getPaymentMethod() != null) {
                String pm = request.getPaymentMethod().toUpperCase().replace(" ", "_");
                if ("INTERNET_BANKING".equals(pm) || "VNPAY".equals(pm) || "BANK_TRANSFER".equals(pm)) {
                    paymentMethod = Order.PaymentMethod.INTERNET_BANKING;
                }
            }

            // 5) Tạo Order
            String orderNumber = "SUN-" + System.currentTimeMillis() + "-"
                    + UUID.randomUUID().toString().substring(0, 6).toUpperCase();
            Order order = new Order();
            order.setOrderNumber(orderNumber);
            order.setUser(user);
            order.setSubtotal(subtotal);
            order.setShippingFee(shippingFee);
            order.setDiscountAmount(discountAmount);
            order.setTotalAmount(totalAmount);
            order.setStatus(Order.Status.PENDING);
            order.setPaymentStatus(Order.PaymentStatus.PENDING);
            order.setPaymentMethod(paymentMethod);
            order.setShippingAddressText(shippingAddressText);
            order.setShippingName(shippingName);
            order.setShippingPhone(shippingPhone);
            order.setNote(request.getNote());
            order.setVoucher(appliedVoucher);

            order = orderRepository.save(order);

            // Update voucher usage
            if (appliedVoucher != null) {
                voucherService.incrementUsageCount(appliedVoucher.getCode());

                // Record user usage
                VoucherUsage usage = new VoucherUsage();
                usage.setVoucher(appliedVoucher);
                usage.setUser(user);
                usage.setOrder(order);
                voucherUsageRepository.save(usage);
            }

            // 6) Tạo OrderItem
            for (OrderLine line : lines) {
                OrderItem oi = new OrderItem();
                oi.setOrder(order);
                oi.setProduct(line.product);
                oi.setProductVariant(line.variant);
                oi.setProductName(line.productName);
                oi.setProductSku(line.sku);
                oi.setSize(line.size);
                oi.setColor(line.color);
                oi.setQuantity(line.quantity);
                oi.setPrice(line.unitPrice);
                oi.setTotalPrice(
                        line.unitPrice.multiply(BigDecimal.valueOf(line.quantity)).setScale(2, RoundingMode.HALF_UP));
                oi.setCostPrice(snapshotCostPrice(line.product, line.variant));
                orderItemRepository.save(oi);
            }

            // 7) Payment record cho INTERNET_BANKING (PENDING)
            if (paymentMethod == Order.PaymentMethod.INTERNET_BANKING) {
                Payment payment = new Payment();
                payment.setOrder(order);
                payment.setPaymentMethod("INTERNET_BANKING");
                payment.setAmount(totalAmount);
                payment.setStatus(Payment.Status.PENDING);
                payment.setPaymentTime(LocalDateTime.now());
                paymentRepository.save(payment);
            }

            // 8) Xóa cart items đã chuyển thành đơn
            if (!cartItemIdsToRemove.isEmpty()) {
                cartItemRepository.deleteByUserIdAndIdIn(userId, cartItemIdsToRemove);
            }

            // 9) Gửi email xác nhận đơn hàng
            try {
                String customerName = user.getFirstName() != null ? user.getFirstName() : user.getUsername();
                String formattedAmount = String.format("%,.0f", totalAmount);
                emailService.sendOrderConfirmation(
                        user.getEmail(),
                        customerName,
                        orderNumber,
                        formattedAmount,
                        shippingAddressText);
            } catch (Exception e) {
                // Log error but don't fail the order creation
            }

            // 10) Load lại order có items để trả DTO
            Order saved = orderRepository.findByIdWithItems(order.getId()).orElse(order);
            return toOrderDetailDTO(saved);
        } catch (Exception e) {
            throw e;
        }
    }

    @Override
    @Transactional
    public OrderDetailDTO cancelOrder(Long userId, Long orderId, CancelOrderRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền hủy đơn hàng này!");
        }

        if (order.getStatus() != Order.Status.PENDING) {
            throw new RuntimeException("Chỉ có thể hủy đơn hàng ở trạng thái chờ xác nhận!");
        }

        // Restore stock if the order was already shipped or delivered
        if (order.getStatus() == Order.Status.SHIPPING || order.getStatus() == Order.Status.DELIVERED) {
            try {
                inventoryService.updateStockForOrder(order, false);
            } catch (Exception e) {
                System.err.println("Failed to restore stock for cancelled order: " + e.getMessage());
            }
        }

        order.setStatus(Order.Status.CANCELLED);
        order.setCancelReason(request.getCancelReason());
        order = orderRepository.save(order);

        // Restore voucher usage
        if (order.getVoucher() != null) {
            voucherService.decrementUsageCount(order.getVoucher().getCode());

            // Delete usage record
            VoucherUsage usage = voucherUsageRepository.findByUserIdAndVoucherIdAndOrderId(
                    userId, order.getVoucher().getId(), order.getId());
            if (usage != null) {
                voucherUsageRepository.delete(usage);
            }
        }

        // Send cancellation email
        try {
            String customerName = order.getUser().getFirstName() != null
                    ? order.getUser().getFirstName()
                    : order.getUser().getUsername();
            emailService.sendOrderCancellation(
                    order.getUser().getEmail(),
                    customerName,
                    order.getOrderNumber(),
                    request.getCancelReason());
        } catch (Exception e) {
            System.err.println("Failed to send order cancellation email: " + e.getMessage());
        }

        return toOrderDetailDTO(order);
    }

    @Override
    @Transactional
    public void updateStatus(Long orderId, Order.Status newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));

        Order.Status oldStatus = order.getStatus();
        order.setStatus(newStatus);

        // Logic for stock adjustment
        // 1. Reduce stock when moving to SHIPPING for the first time
        if (newStatus == Order.Status.SHIPPING && oldStatus != Order.Status.SHIPPING && oldStatus != Order.Status.DELIVERED) {
            inventoryService.updateStockForOrder(order, true);
        }
        // 2. Restore stock if moving to CANCELLED from SHIPPING or DELIVERED
        else if (newStatus == Order.Status.CANCELLED && (oldStatus == Order.Status.SHIPPING || oldStatus == Order.Status.DELIVERED)) {
            inventoryService.updateStockForOrder(order, false);
        }

        // If delivered, mark payment as PAID if it was COD
        if (newStatus == Order.Status.DELIVERED && order.getPaymentMethod() == Order.PaymentMethod.COD) {
            order.setPaymentStatus(Order.PaymentStatus.PAID);
        }

        orderRepository.save(order);

        // Create notification for the customer
        String statusLabel = getStatusLabel(newStatus);
        notificationService.createNotification(
                order.getUser(),
                "Cập nhật đơn hàng",
                "Đơn hàng #" + order.getOrderNumber() + " đã chuyển sang trạng thái: " + statusLabel,
                "ORDER_STATUS_UPDATED",
                "/account/orders");

        // Send status update email
        try {
            String customerName = order.getUser().getFirstName() != null
                    ? order.getUser().getFirstName()
                    : order.getUser().getUsername();
            String statusMessage = getStatusMessage(newStatus);
            emailService.sendOrderStatusUpdate(
                    order.getUser().getEmail(),
                    customerName,
                    order.getOrderNumber(),
                    statusLabel,
                    statusMessage);
        } catch (Exception e) {
            System.err.println("Failed to send order status update email: " + e.getMessage());
        }
    }

    @Override
    public OrderDetailDTO getOrderDetailByNumber(Long userId, String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy đơn hàng!"));
        
        if (!order.getUser().getId().equals(userId)) {
            throw new RuntimeException("Bạn không có quyền xem đơn hàng này!");
        }
        
        // Re-load with items to avoid lazy initialization issues if needed
        Order saved = orderRepository.findByIdWithItems(order.getId()).orElse(order);
        return toOrderDetailDTO(saved);
    }

    private String getStatusLabel(Order.Status status) {
        switch (status) {
            case PENDING:
                return "Chờ xác nhận";
            case PROCESSING:
                return "Chờ lấy hàng";
            case SHIPPING:
                return "Đang giao hàng";
            case DELIVERED:
                return "Đã hoàn thành";
            case RETURNED:
                return "Đã hoàn trả";
            case CANCELLED:
                return "Đã hủy";
            default:
                return status.name();
        }
    }

    private String getStatusMessage(Order.Status status) {
        switch (status) {
            case PENDING:
                return "Đơn hàng của bạn đang chờ xác nhận từ người bán.";
            case PROCESSING:
                return "Đơn hàng của bạn đã được xác nhận và đang được chuẩn bị.";
            case SHIPPING:
                return "Đơn hàng của bạn đang trên đường giao đến bạn.";
            case DELIVERED:
                return "Đơn hàng của bạn đã được giao thành công. Cảm ơn bạn đã mua hàng!";
            case RETURNED:
                return "Đơn hàng của bạn đã được hoàn trả.";
            case CANCELLED:
                return "Đơn hàng của bạn đã bị hủy.";
            default:
                return "Trạng thái đơn hàng đã được cập nhật.";
        }
    }

    /** Giá vốn tại thời điểm đặt hàng — lưu snapshot để doanh thu/lợi nhuận không đổi khi sửa giá nhập sau này. */
    private BigDecimal snapshotCostPrice(Product product, ProductVariant variant) {
        if (variant != null && variant.getCostPrice() != null) {
            return variant.getCostPrice();
        }
        if (product != null && product.getCostPrice() != null) {
            return product.getCostPrice();
        }
        return null;
    }

    private BigDecimal getUnitPrice(Product product, ProductVariant variant) {
        BigDecimal salePrice = null;
        BigDecimal listPrice = null;

        if (variant != null) {
            salePrice = variant.getSalePrice();
            listPrice = variant.getPrice();
        }

        // Fallback to product sale price if variant doesn't have one
        if (salePrice == null || salePrice.compareTo(BigDecimal.ZERO) <= 0) {
            salePrice = product.getSalePrice();
        }

        // If a sale price is found (either variant or product), use it
        if (salePrice != null && salePrice.compareTo(BigDecimal.ZERO) > 0) {
            return salePrice;
        }

        // Otherwise return list price, falling back to product list price if variant
        // list price is null
        if (listPrice == null || listPrice.compareTo(BigDecimal.ZERO) <= 0) {
            listPrice = product.getPrice();
        }

        return listPrice;
    }

    private String formatAddress(Address a) {
        StringBuilder sb = new StringBuilder();
        if (a.getAddressLine1() != null)
            sb.append(a.getAddressLine1());
        if (a.getAddressLine2() != null && !a.getAddressLine2().isEmpty())
            sb.append(", ").append(a.getAddressLine2());
        if (a.getCity() != null)
            sb.append(", ").append(a.getCity());
        if (a.getState() != null && !a.getState().isEmpty())
            sb.append(", ").append(a.getState());
        if (a.getCountry() != null)
            sb.append(", ").append(a.getCountry());
        if (a.getPostalCode() != null && !a.getPostalCode().isEmpty())
            sb.append(" - ").append(a.getPostalCode());
        return sb.toString();
    }

    private OrderDetailDTO toOrderDetailDTO(Order order) {
        OrderDetailDTO dto = new OrderDetailDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setSubtotal(order.getSubtotal());
        dto.setShippingFee(order.getShippingFee());
        dto.setDiscountAmount(order.getDiscountAmount());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus().name());
        dto.setPaymentStatus(order.getPaymentStatus().name());
        dto.setPaymentMethod(order.getPaymentMethod().name());
        dto.setShippingAddressText(order.getShippingAddressText());
        dto.setShippingName(order.getShippingName());
        dto.setShippingPhone(order.getShippingPhone());
        dto.setNote(order.getNote());
        dto.setCancelReason(order.getCancelReason());
        dto.setCreatedAt(order.getCreatedAt());
        List<OrderItemDTO> items = order.getItems().stream()
                .map(this::toOrderItemDTO)
                .collect(Collectors.toList());
        dto.setItems(items);
        return dto;
    }

    private OrderItemDTO toOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct() != null ? item.getProduct().getId() : null);
        dto.setProductName(item.getProductName());
        dto.setProductSku(item.getProductSku());
        dto.setSize(item.getSize());
        dto.setColor(item.getColor());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPrice());
        dto.setTotalPrice(item.getTotalPrice());

        if (item.getProduct() != null && item.getProduct().getImages() != null) {
            item.getProduct().getImages().stream()
                    .filter(ProductImage::getIsPrimary)
                    .findFirst()
                    .ifPresent(img -> dto.setImageUrl(img.getImageUrl()));

            // Fallback to first image if no primary
            if (dto.getImageUrl() == null && !item.getProduct().getImages().isEmpty()) {
                dto.setImageUrl(item.getProduct().getImages().stream().findFirst().get().getImageUrl());
            }
        }
        return dto;
    }

    private static class OrderLine {
        final Product product;
        final ProductVariant variant;
        final String productName;
        final String sku;
        final String size;
        final String color;
        final int quantity;
        final BigDecimal unitPrice;

        OrderLine(Product product, ProductVariant variant, String productName, String sku, String size, String color,
                int quantity, BigDecimal unitPrice) {
            this.product = product;
            this.variant = variant;
            this.productName = productName;
            this.sku = sku;
            this.size = size;
            this.color = color;
            this.quantity = quantity;
            this.unitPrice = unitPrice;
        }
    }
}
