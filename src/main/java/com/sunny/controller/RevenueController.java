package com.sunny.controller;

import com.sunny.dto.*;
import com.sunny.entity.Order;
import com.sunny.service.RevenueService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/api/admin/revenue")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class RevenueController {

    private final RevenueService revenueService;

    /**
     * Get revenue summary KPIs
     * GET
     * /api/admin/revenue/summary?startDate=2024-01-01T00:00:00&endDate=2024-12-31T23:59:59&status=DELIVERED
     */
    @GetMapping("/summary")
    public ResponseEntity<RevenueStatsDTO> getRevenueSummary(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long productId) {

        // Default to DELIVERED status if not specified
        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;

        // Default to today if dates not provided
        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();

        RevenueStatsDTO stats = revenueService.getRevenueSummary(
                defaultStartDate, defaultEndDate, filterStatus, categoryId, productId);

        return ResponseEntity.ok(stats);
    }

    /**
     * Get revenue chart data
     * GET /api/admin/revenue/chart?startDate=...&endDate=...&groupBy=DAY
     */
    @GetMapping("/chart")
    public ResponseEntity<RevenueChartDataDTO> getRevenueChart(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status,
            @RequestParam(defaultValue = "DAY") String groupBy) {

        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;

        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();

        RevenueChartDataDTO chartData = revenueService.getRevenueChartData(
                defaultStartDate, defaultEndDate, filterStatus, groupBy);

        return ResponseEntity.ok(chartData);
    }

    /**
     * Get revenue by orders (paginated)
     * GET /api/admin/revenue/orders?page=0&size=10
     */
    @GetMapping("/orders")
    public ResponseEntity<Page<RevenueByOrderDTO>> getRevenueByOrders(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;
        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();
        Pageable pageable = PageRequest.of(page, size);

        Page<RevenueByOrderDTO> orders = revenueService.getRevenueByOrders(
                defaultStartDate, defaultEndDate, filterStatus, pageable);

        return ResponseEntity.ok(orders);
    }

    /**
     * Get revenue by products with variant details
     * GET /api/admin/revenue/products
     */
    @GetMapping("/products")
    public ResponseEntity<List<RevenueByProductDTO>> getRevenueByProducts(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status,
            @RequestParam(required = false) Long categoryId) {

        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;
        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();

        List<RevenueByProductDTO> products = revenueService.getRevenueByProducts(
                defaultStartDate, defaultEndDate, filterStatus, categoryId);

        return ResponseEntity.ok(products);
    }

    /**
     * Get profit analysis
     * GET /api/admin/revenue/profit-analysis
     */
    @GetMapping("/profit-analysis")
    public ResponseEntity<ProfitAnalysisDTO> getProfitAnalysis(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status) {

        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;
        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();

        ProfitAnalysisDTO analysis = revenueService.getProfitAnalysis(
                defaultStartDate, defaultEndDate, filterStatus);

        return ResponseEntity.ok(analysis);
    }

    /**
     * Get cancelled/returned orders for reference
     * GET /api/admin/revenue/cancelled-orders
     */
    @GetMapping("/cancelled-orders")
    public ResponseEntity<List<CancelledOrderDTO>> getCancelledOrders(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        LocalDateTime defaultEndDate = endDate != null ? endDate : LocalDateTime.now();
        LocalDateTime defaultStartDate = startDate != null ? startDate : defaultEndDate.toLocalDate().atStartOfDay();

        List<CancelledOrderDTO> orders = revenueService.getCancelledOrders(defaultStartDate, defaultEndDate);

        return ResponseEntity.ok(orders);
    }

    /**
     * Export revenue data to Excel
     * GET /api/admin/revenue/export?format=EXCEL
     */
    @GetMapping("/export")
    public ResponseEntity<byte[]> exportRevenue(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(required = false) Order.Status status,
            @RequestParam(defaultValue = "EXCEL") String format) {

        Order.Status filterStatus = status != null ? status : Order.Status.DELIVERED;

        byte[] data;
        String filename;
        MediaType mediaType;

        if ("CSV".equalsIgnoreCase(format)) {
            data = revenueService.exportToCsv(startDate, endDate, filterStatus);
            filename = "doanhthu_" + System.currentTimeMillis() + ".csv";
            mediaType = MediaType.TEXT_PLAIN;
        } else {
            data = revenueService.exportToExcel(startDate, endDate, filterStatus);
            filename = "doanhthu_" + System.currentTimeMillis() + ".xlsx";
            mediaType = MediaType.APPLICATION_OCTET_STREAM;
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(mediaType);
        headers.setContentDispositionFormData("attachment", filename);
        headers.setContentLength(data.length);

        return new ResponseEntity<>(data, headers, HttpStatus.OK);
    }
}
