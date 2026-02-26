package com.sunny.service;

import com.sunny.dto.*;
import com.sunny.entity.Order;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

public interface RevenueService {

    /**
     * Get revenue summary KPIs for the given filters
     */
    RevenueStatsDTO getRevenueSummary(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Long categoryId,
            Long productId);

    /**
     * Get revenue chart data grouped by day/week/month
     */
    RevenueChartDataDTO getRevenueChartData(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            String groupBy // "DAY", "WEEK", "MONTH"
    );

    /**
     * Get revenue breakdown by orders (paginated)
     */
    Page<RevenueByOrderDTO> getRevenueByOrders(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Pageable pageable);

    /**
     * Get revenue breakdown by products with variant details
     */
    List<RevenueByProductDTO> getRevenueByProducts(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Long categoryId);

    /**
     * Get profit analysis with top/bottom products
     */
    ProfitAnalysisDTO getProfitAnalysis(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status);

    /**
     * Get cancelled/returned orders for reference
     */
    List<CancelledOrderDTO> getCancelledOrders(
            LocalDateTime startDate,
            LocalDateTime endDate);

    /**
     * Export revenue data to Excel
     */
    byte[] exportToExcel(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status);

    /**
     * Export revenue data to CSV
     */
    byte[] exportToCsv(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status);
}
