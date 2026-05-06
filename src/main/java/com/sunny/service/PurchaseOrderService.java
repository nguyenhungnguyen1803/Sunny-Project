package com.sunny.service;

import com.sunny.dto.CreatePurchaseOrderRequest;
import com.sunny.dto.InspectPurchaseOrderRequest;
import com.sunny.dto.PurchaseOrderDTO;
import com.sunny.dto.PurchaseOrderItemDTO;
import com.sunny.entity.*;
import com.sunny.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Service for managing purchase orders
 */
@Service
@RequiredArgsConstructor
public class PurchaseOrderService {

    private final PurchaseOrderRepository purchaseOrderRepository;
    private final PurchaseOrderItemRepository purchaseOrderItemRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository productVariantRepository;
    private final StockNotificationService stockNotificationService;
    private final com.sunny.service.NotificationService notificationService;

    /**
     * Get all purchase orders
     */
    @Transactional(readOnly = true)
    public List<PurchaseOrderDTO> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get purchase order by ID with items
     */
    @Transactional(readOnly = true)
    public PurchaseOrderDTO getPurchaseOrderById(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found with id: " + id));
        return toDTO(po);
    }

    /**
     * Get purchase orders by status
     */
    @Transactional(readOnly = true)
    public List<PurchaseOrderDTO> getPurchaseOrdersByStatus(String status) {
        PurchaseOrder.Status poStatus = PurchaseOrder.Status.valueOf(status);
        return purchaseOrderRepository.findByStatusOrderByCreatedAtDesc(poStatus).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Search purchase orders with filters
     */
    @Transactional(readOnly = true)
    public List<PurchaseOrderDTO> getPurchaseOrdersWithFilters(
            String poNumber, Long supplierId, LocalDate startDate, LocalDate endDate, String status) {

        PurchaseOrder.Status poStatus = (status != null && !status.isEmpty()) ? PurchaseOrder.Status.valueOf(status)
                : null;

        return purchaseOrderRepository.findWithFilters(poNumber, supplierId, startDate, endDate, poStatus).stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    /**
     * Create new purchase order (DRAFT status)
     */
    @Transactional
    public PurchaseOrderDTO createPurchaseOrder(CreatePurchaseOrderRequest request, Long userId) {
        // Validate supplier
        Supplier supplier = supplierRepository.findById(request.getSupplierId())
                .orElseThrow(() -> new RuntimeException("Supplier not found"));

        // Create purchase order
        PurchaseOrder po = new PurchaseOrder();
        po.setPoNumber(generatePONumber());
        po.setSupplier(supplier);
        po.setOrderDate(request.getOrderDate() != null ? request.getOrderDate() : LocalDate.now());
        po.setExpectedDeliveryDate(request.getExpectedDeliveryDate());
        po.setStatus(PurchaseOrder.Status.DRAFT);
        po.setTaxAmount(request.getTaxAmount() != null ? request.getTaxAmount() : BigDecimal.ZERO);
        po.setShippingFee(request.getShippingFee() != null ? request.getShippingFee() : BigDecimal.ZERO);
        po.setNotes(request.getNotes());

        // Calculate totals
        BigDecimal subtotal = BigDecimal.ZERO;
        for (CreatePurchaseOrderRequest.PurchaseOrderItemRequest itemReq : request.getItems()) {
            BigDecimal itemTotal = itemReq.getCostPrice().multiply(new BigDecimal(itemReq.getQuantity()));
            subtotal = subtotal.add(itemTotal);
        }

        po.setSubtotal(subtotal);
        po.setTotalAmount(subtotal.add(po.getTaxAmount()).add(po.getShippingFee()));

        // Save purchase order first
        PurchaseOrder savedPO = purchaseOrderRepository.save(po);

        // Create items
        for (CreatePurchaseOrderRequest.PurchaseOrderItemRequest itemReq : request.getItems()) {
            PurchaseOrderItem item = new PurchaseOrderItem();
            item.setPurchaseOrder(savedPO);

            // Get product info
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found: " + itemReq.getProductId()));
            item.setProduct(product);

            // Handle variant if provided
            if (itemReq.getProductVariantId() != null) {
                ProductVariant variant = productVariantRepository.findById(itemReq.getProductVariantId())
                        .orElseThrow(() -> new RuntimeException("Product variant not found"));
                item.setProductVariant(variant);
                item.setProductName(product.getName() + " - " + variant.getName());
                item.setSku(variant.getSku());
            } else {
                item.setProductName(product.getName());
                item.setSku(product.getSku());
            }

            item.setQuantity(itemReq.getQuantity());
            item.setCostPrice(itemReq.getCostPrice());
            item.setTotalPrice(itemReq.getCostPrice().multiply(new BigDecimal(itemReq.getQuantity())));

            purchaseOrderItemRepository.save(item);
        }

        // Trigger notification for admins/staff
        notificationService.createNotificationForAdmins(
                "Phiếu nhập hàng mới: " + savedPO.getPoNumber(),
                "Nhà cung cấp: " + supplier.getName() + " - Tổng tiền: "
                        + String.format("%,.0f", savedPO.getTotalAmount()),
                "PURCHASE_ORDER_NEW",
                "/admin/inventory/purchase-orders/" + savedPO.getId());

        // Reload with items
        return getPurchaseOrderById(savedPO.getId());
    }

    /**
     * Confirm purchase order - update stock and cost price
     */
    @Transactional
    public PurchaseOrderDTO confirmPurchaseOrder(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found"));

        if (po.getStatus() != PurchaseOrder.Status.DRAFT && po.getStatus() != PurchaseOrder.Status.INSPECTING) {
            throw new RuntimeException("Only DRAFT or INSPECTING purchase orders can be confirmed");
        }

        // Update stock and cost price for each item
        java.util.Set<Product> productsWithVariantsUpdated = new java.util.HashSet<>();
        for (PurchaseOrderItem item : po.getItems()) {
            Integer quantityToImport = item.getActualQuantity() != null ? item.getActualQuantity() : item.getQuantity();

            if (item.getProductVariant() != null) {
                // Update variant stock and cost price
                ProductVariant variant = item.getProductVariant();
                variant.setStockQuantity(variant.getStockQuantity() + quantityToImport);
                variant.setCostPrice(item.getCostPrice());
                productVariantRepository.save(variant);

                // Mark product for stock recomputation based on its variants
                productsWithVariantsUpdated.add(variant.getProduct());

                // Notify if stock was replenished
                stockNotificationService.processStockUpdate(variant.getProduct().getId(), variant.getId());
            } else {
                // Update product stock and cost price
                Product product = item.getProduct();
                product.setStockQuantity(product.getStockQuantity() + quantityToImport);
                product.setCostPrice(item.getCostPrice());
                productRepository.save(product);

                // Notify if stock was replenished
                stockNotificationService.processStockUpdate(product.getId(), null);
            }
        }

        // Recalculate total stock quantity for products that use variants
        for (Product product : productsWithVariantsUpdated) {
            Integer totalStock = productVariantRepository.sumStockByProductId(product.getId());
            product.setStockQuantity(totalStock != null ? totalStock : 0);
            productRepository.save(product);
        }

        // Update PO status
        po.setStatus(PurchaseOrder.Status.CONFIRMED);
        po.setActualDeliveryDate(LocalDate.now());
        purchaseOrderRepository.save(po);

        // Trigger notification
        notificationService.createNotificationForAdmins(
                "Phiếu nhập hàng đã hoàn tất: " + po.getPoNumber(),
                "Dữ liệu tồn kho đã được cập nhật thành công.",
                "PURCHASE_ORDER_CONFIRMED",
                "/admin/inventory/purchase-orders/" + po.getId());

        return toDTO(po);
    }

    /**
     * Submit inspection results for purchase order
     */
    @Transactional
    public PurchaseOrderDTO inspectPurchaseOrder(Long id, InspectPurchaseOrderRequest request) {
        PurchaseOrder po = purchaseOrderRepository.findByIdWithItems(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found"));

        if (po.getStatus() != PurchaseOrder.Status.INSPECTING) {
            throw new RuntimeException("Purchase order must be in INSPECTING status to record inspection results");
        }

        BigDecimal newSubtotal = BigDecimal.ZERO;

        for (InspectPurchaseOrderRequest.ItemInspection inspection : request.getItems()) {
            PurchaseOrderItem item = po.getItems().stream()
                    .filter(i -> i.getId().equals(inspection.getItemId()))
                    .findFirst()
                    .orElseThrow(() -> new RuntimeException(
                            "Item not found in this purchase order: " + inspection.getItemId()));

            item.setActualQuantity(inspection.getActualQuantity());
            item.setInspectionNote(inspection.getInspectionNote());
            
            // Recalculate item total price based on actual quantity
            Integer finalQty = inspection.getActualQuantity() != null ? inspection.getActualQuantity() : item.getQuantity();
            item.setTotalPrice(item.getCostPrice().multiply(new BigDecimal(finalQty)));
            
            newSubtotal = newSubtotal.add(item.getTotalPrice());
            
            purchaseOrderItemRepository.save(item);
        }

        // Update Purchase Order totals
        po.setSubtotal(newSubtotal);
        po.setTotalAmount(newSubtotal
            .add(po.getTaxAmount() != null ? po.getTaxAmount() : BigDecimal.ZERO)
            .add(po.getShippingFee() != null ? po.getShippingFee() : BigDecimal.ZERO));
            
        purchaseOrderRepository.save(po);

        return toDTO(po);
    }

    /**
     * Mark purchase order as inspecting (goods received but not yet put in stock)
     */
    @Transactional
    public PurchaseOrderDTO receivePurchaseOrder(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found"));

        if (po.getStatus() != PurchaseOrder.Status.DRAFT) {
            throw new RuntimeException("Only DRAFT purchase orders can be marked as inspecting");
        }

        po.setStatus(PurchaseOrder.Status.INSPECTING);
        purchaseOrderRepository.save(po);

        // Trigger notification
        notificationService.createNotificationForAdmins(
                "Phiếu nhập đang kiểm hàng: " + po.getPoNumber(),
                "Vui lòng nhập kết quả kiểm kê thực tế.",
                "PURCHASE_ORDER_INSPECTING",
                "/admin/inventory/purchase-orders/" + po.getId());

        return toDTO(po);
    }

    /**
     * Cancel purchase order
     */
    @Transactional
    public PurchaseOrderDTO cancelPurchaseOrder(Long id) {
        PurchaseOrder po = purchaseOrderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Purchase order not found"));

        if (po.getStatus() == PurchaseOrder.Status.CONFIRMED || po.getStatus() == PurchaseOrder.Status.RECEIVED) {
            throw new RuntimeException("Cannot cancel confirmed or received purchase orders");
        }

        po.setStatus(PurchaseOrder.Status.CANCELLED);
        purchaseOrderRepository.save(po);

        // Trigger notification
        notificationService.createNotificationForAdmins(
                "Phiếu nhập đã bị hủy: " + po.getPoNumber(),
                "Phiếu nhập hàng từ " + po.getSupplier().getName() + " đã bị hủy.",
                "PURCHASE_ORDER_CANCELLED",
                "/admin/inventory/purchase-orders/" + po.getId());

        return toDTO(po);
    }

    /**
     * Generate unique PO number: PN-YYYYMMDD-XXX
     */
    private String generatePONumber() {
        String today = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String prefix = "PN-" + today + "-";

        List<String> existingNumbers = purchaseOrderRepository.findLatestPoNumber();
        int sequence = 1;

        for (String poNumber : existingNumbers) {
            if (poNumber != null && poNumber.startsWith(prefix)) {
                try {
                    int num = Integer.parseInt(poNumber.substring(prefix.length()));
                    if (num >= sequence) {
                        sequence = num + 1;
                    }
                } catch (NumberFormatException e) {
                    // Skip invalid numbers
                }
            }
        }

        return prefix + String.format("%03d", sequence);
    }

    /**
     * Convert entity to DTO
     */
    private PurchaseOrderDTO toDTO(PurchaseOrder po) {
        PurchaseOrderDTO dto = new PurchaseOrderDTO();
        dto.setId(po.getId());
        dto.setPoNumber(po.getPoNumber());

        if (po.getSupplier() != null) {
            dto.setSupplierId(po.getSupplier().getId());
            dto.setSupplierName(po.getSupplier().getName());
        }

        dto.setOrderDate(po.getOrderDate());
        dto.setExpectedDeliveryDate(po.getExpectedDeliveryDate());
        dto.setActualDeliveryDate(po.getActualDeliveryDate());
        dto.setStatus(po.getStatus() != null ? po.getStatus().name() : null);
        dto.setSubtotal(po.getSubtotal());
        dto.setTaxAmount(po.getTaxAmount());
        dto.setShippingFee(po.getShippingFee());
        dto.setTotalAmount(po.getTotalAmount());
        dto.setNotes(po.getNotes());

        if (po.getCreatedBy() != null) {
            dto.setCreatedById(po.getCreatedBy().getId());
            dto.setCreatedByName(po.getCreatedBy().getUsername()); // Use username as name if full name not available
        }

        dto.setCreatedAt(po.getCreatedAt());
        dto.setUpdatedAt(po.getUpdatedAt());

        // Convert items
        if (po.getItems() != null) {
            dto.setItems(po.getItems().stream()
                    .map(this::toItemDTO)
                    .collect(Collectors.toList()));
        }

        return dto;
    }

    /**
     * Convert item entity to DTO
     */
    private PurchaseOrderItemDTO toItemDTO(PurchaseOrderItem item) {
        PurchaseOrderItemDTO dto = new PurchaseOrderItemDTO();
        dto.setId(item.getId());
        dto.setProductId(item.getProduct().getId());
        dto.setProductVariantId(item.getProductVariant() != null ? item.getProductVariant().getId() : null);
        dto.setProductName(item.getProductName());
        dto.setSku(item.getSku());
        dto.setQuantity(item.getQuantity());
        dto.setActualQuantity(item.getActualQuantity());
        dto.setInspectionNote(item.getInspectionNote());
        dto.setCostPrice(item.getCostPrice());
        dto.setTotalPrice(item.getTotalPrice());
        return dto;
    }
}
