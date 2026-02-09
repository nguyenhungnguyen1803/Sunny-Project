package com.sunny.controller;

import com.sunny.dto.CreatePurchaseOrderRequest;
import com.sunny.dto.PurchaseOrderDTO;
import com.sunny.service.PurchaseOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.format.annotation.DateTimeFormat;
import java.time.LocalDate;
import java.util.List;

/**
 * REST Controller for Purchase Order management
 */
@RestController
@RequestMapping("/api/admin/purchase-orders")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class PurchaseOrderController {

    private final PurchaseOrderService purchaseOrderService;

    /**
     * Get all purchase orders
     */
    @GetMapping
    public ResponseEntity<List<PurchaseOrderDTO>> getAllPurchaseOrders(
            @RequestParam(required = false) String poNumber,
            @RequestParam(required = false) Long supplierId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate,
            @RequestParam(required = false) String status) {
        
        if (poNumber == null && supplierId == null && startDate == null && endDate == null && status == null) {
            return ResponseEntity.ok(purchaseOrderService.getAllPurchaseOrders());
        }
        
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrdersWithFilters(poNumber, supplierId, startDate, endDate, status));
    }

    /**
     * Get purchase order by ID
     */
    @GetMapping("/{id}")
    public ResponseEntity<PurchaseOrderDTO> getPurchaseOrderById(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrderById(id));
    }

    /**
     * Get purchase orders by status
     */
    @GetMapping("/status/{status}")
    public ResponseEntity<List<PurchaseOrderDTO>> getPurchaseOrdersByStatus(@PathVariable String status) {
        return ResponseEntity.ok(purchaseOrderService.getPurchaseOrdersByStatus(status));
    }

    /**
     * Create new purchase order
     */
    @PostMapping
    public ResponseEntity<PurchaseOrderDTO> createPurchaseOrder(
            @RequestBody CreatePurchaseOrderRequest request,
            @RequestParam(required = false) Long userId) {
        PurchaseOrderDTO created = purchaseOrderService.createPurchaseOrder(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    /**
     * Confirm purchase order - updates stock and cost price
     */
    @PostMapping("/{id}/confirm")
    public ResponseEntity<PurchaseOrderDTO> confirmPurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.confirmPurchaseOrder(id));
    }

    /**
     * Cancel purchase order
     */
    @PostMapping("/{id}/cancel")
    public ResponseEntity<PurchaseOrderDTO> cancelPurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.cancelPurchaseOrder(id));
    }

    /**
     * Mark as inspecting (goods received)
     */
    @PostMapping("/{id}/receive")
    public ResponseEntity<PurchaseOrderDTO> receivePurchaseOrder(@PathVariable Long id) {
        return ResponseEntity.ok(purchaseOrderService.receivePurchaseOrder(id));
    }

    /**
     * Get printable HTML for purchase order
     * TODO: Implement print template
     */
    @GetMapping("/{id}/print")
    public ResponseEntity<String> getPrintableHTML(@PathVariable Long id) {
        PurchaseOrderDTO po = purchaseOrderService.getPurchaseOrderById(id);
        
        java.text.NumberFormat nf = java.text.NumberFormat.getCurrencyInstance(new java.util.Locale("vi", "VN"));
        java.time.format.DateTimeFormatter df = java.time.format.DateTimeFormatter.ofPattern("dd/MM/yyyy");
        
        StringBuilder itemsHtml = new StringBuilder();
        int stt = 1;
        for (com.sunny.dto.PurchaseOrderItemDTO item : po.getItems()) {
            itemsHtml.append("<tr>")
                     .append("<td style='text-align:center;'>").append(stt++).append("</td>")
                     .append("<td>").append(item.getProductName()).append("<br><small style='color:#666'>SKU: ").append(item.getSku()).append("</small></td>")
                     .append("<td style='text-align:right;'>").append(item.getQuantity()).append("</td>")
                     .append("<td style='text-align:right;'>").append(nf.format(item.getCostPrice())).append("</td>")
                     .append("<td style='text-align:right; font-weight:bold;'>").append(nf.format(item.getTotalPrice())).append("</td>")
                     .append("</tr>");
        }

        String statusText = po.getStatus().equals("DRAFT") ? "ĐANG ĐẶT HÀNG" : 
                            po.getStatus().equals("CONFIRMED") ? "ĐÃ NHẬP KHO" : 
                            po.getStatus().equals("CANCELLED") ? "ĐÃ HỦY" : po.getStatus();

        String html = "<!DOCTYPE html>"
                + "<html lang='vi'><head><meta charset='UTF-8'><title>Phiếu Nhập Hàng " + po.getPoNumber() + "</title>"
                + "<style>"
                + "@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;800&display=swap');"
                + "body { font-family: 'Plus Jakarta Sans', sans-serif; line-height: 1.6; color: #1a1a1a; margin: 0; padding: 40px; background: #fff; }"
                + ".container { max-width: 850px; margin: 0 auto; }"
                + ".header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 40px; padding-bottom: 20px; border-bottom: 3px solid #1a1a1a; }"
                + ".logo { font-size: 32px; font-weight: 800; letter-spacing: -1px; text-transform: uppercase; }"
                + ".store-info { text-align: right; font-size: 13px; color: #444; }"
                + ".title-header { text-align: center; margin: 30px 0; }"
                + ".title-header h1 { font-size: 28px; font-weight: 800; margin: 0; text-transform: uppercase; letter-spacing: 2px; }"
                + ".po-meta { font-size: 14px; color: #666; margin-top: 5px; }"
                + ".info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }"
                + ".info-box { padding: 20px; background: #f8f9fa; border-radius: 12px; }"
                + ".info-box h3 { margin: 0 0 15px 0; font-size: 14px; font-weight: 800; text-transform: uppercase; color: #666; border-bottom: 1px solid #ddd; padding-bottom: 8px; }"
                + ".info-item { font-size: 14px; margin-bottom: 6px; display: flex; }"
                + ".info-item label { font-weight: 600; width: 130px; color: #444; flex-shrink: 0; }"
                + "table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }"
                + "th { background: #1a1a1a; color: #fff; padding: 12px 15px; text-align: left; font-size: 12px; font-weight: 600; text-transform: uppercase; }"
                + "td { padding: 12px 15px; border-bottom: 1px solid #eee; font-size: 14px; }"
                + ".summary-table { margin-left: auto; width: 320px; margin-top: 20px; }"
                + ".summary-row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }"
                + ".summary-row.total { border-top: 2px solid #1a1a1a; margin-top: 10px; padding-top: 15px; font-weight: 800; font-size: 18px; }"
                + ".notes-section { margin-top: 30px; font-size: 14px; font-style: italic; color: #666; padding: 15px; border-left: 4px solid #eee; }"
                + ".footer-sigs { margin-top: 80px; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; text-align: center; }"
                + ".sig-box { font-size: 14px; }"
                + ".sig-box h4 { margin-bottom: 60px; font-weight: 800; }"
                + "@media print { .no-print { display: none; } body { padding: 20px; } }"
                + ".status-badge { display: inline-block; padding: 4px 12px; background: #eee; border-radius: 20px; font-size: 12px; font-weight: 800; }"
                + "</style></head><body>"
                + "<div class='container'>"
                + "<div class='header'>"
                + "<div class='logo'>SUNNY E-COMMERCE</div>"
                + "<div class='store-info'><strong>SUNNY FASHION SYSTEM</strong><br>QTSC 9 Building, Đ. Tô Ký, Quận 12, TP. Hồ Chí Minh<br>Hotline: 0368 913 982 | contact@sunny.com</div>"
                + "</div>"
                + "<div class='title-header'>"
                + "<h1>PHIẾU NHẬP HÀNG</h1>"
                + "<div class='po-meta'>Số phiếu: <strong>" + po.getPoNumber() + "</strong> | Ngày lập: " + df.format(po.getOrderDate()) + "</div>"
                + "</div>"
                + "<div class='info-grid'>"
                + "<div class='info-box'><h3>THÔNG TIN GIAO NHẬN</h3>"
                + "<div class='info-item'><label>Dự kiến giao:</label> " + (po.getExpectedDeliveryDate() != null ? df.format(po.getExpectedDeliveryDate()) : "-") + "</div>"
                + "<div class='info-item'><label>Trạng thái:</label> <span class='status-badge'>" + statusText + "</span></div>"
                + "</div>"
                + "<div class='info-box'><h3>NHÀ CUNG CẤP</h3>"
                + "<div class='info-item'><label>Đối tác:</label> <strong>" + po.getSupplierName() + "</strong></div>"
                + "<div class='info-item'><label>ID đối tác:</label> #" + po.getSupplierId() + "</div>"
                + "</div></div>"
                + "<table><thead><tr><th style='width:40px;'>STT</th><th>CHI TIẾT MẶT HÀNG</th><th style='text-align:right;'>SL</th><th style='text-align:right;'>ĐƠN GIÁ</th><th style='text-align:right;'>THÀNH TIỀN</th></tr></thead>"
                + "<tbody>" + itemsHtml.toString() + "</tbody></table>"
                + "<div class='summary-table'>"
                + "<div class='summary-row'><span>Tổng tiền hàng:</span> <span>" + nf.format(po.getSubtotal()) + "</span></div>"
                + "<div class='summary-row'><span>Thuế (VAT):</span> <span>" + nf.format(po.getTaxAmount()) + "</span></div>"
                + "<div class='summary-row'><span>Phí vận chuyển:</span> <span>" + nf.format(po.getShippingFee()) + "</span></div>"
                + "<div class='summary-row total'><span>TỔNG THANH TOÁN:</span> <span>" + nf.format(po.getTotalAmount()) + "</span></div>"
                + "</div>"
                + "<div class='notes-section'><strong>Ghi chú:</strong> " + (po.getNotes() != null && !po.getNotes().isEmpty() ? po.getNotes() : "N/A") + "</div>"
                + "<div class='footer-sigs'>"
                + "<div class='sig-box'><h4>Người lập phiếu</h4>(Ký, ghi rõ họ tên)</div>"
                + "<div class='sig-box'><h4>Thủ kho</h4>(Ký, ghi rõ họ tên)</div>"
                + "<div class='sig-box'><h4>Nhà cung cấp</h4>(Ký, ghi rõ họ tên)</div>"
                + "</div>"
                + "<div class='no-print' style='margin-top: 60px; text-align: center;'>"
                + "<button onclick='window.print()' style='padding: 12px 40px; background: #1a1a1a; color: #fff; border: none; border-radius: 8px; font-weight: 800; cursor: pointer; letter-spacing: 1px;'>IN PHIẾU NGAY</button>"
                + "</div></div></body></html>";
        
        return ResponseEntity.ok(html);
    }
}
