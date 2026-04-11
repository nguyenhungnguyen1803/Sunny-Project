package com.sunny.service.impl;

import com.sunny.dto.*;
import com.sunny.entity.Order;
import com.sunny.entity.OrderItem;
import com.sunny.entity.Product;
import com.sunny.entity.ProductVariant;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.OrderItemRepository;
import com.sunny.service.RevenueService;
import lombok.RequiredArgsConstructor;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RevenueServiceImpl implements RevenueService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    public RevenueStatsDTO getRevenueSummary(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Long categoryId,
            Long productId) {

        List<Order> orders = getFilteredOrders(startDate, endDate, status, categoryId, productId);

        BigDecimal totalRevenue = orders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Long totalOrders = (long) orders.size();

        BigDecimal avgOrderValue = totalOrders > 0
                ? totalRevenue.divide(BigDecimal.valueOf(totalOrders), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        // Calculate total cost and profit
        BigDecimal[] costAndProfit = calculateCostAndProfit(orders);
        BigDecimal totalCost = costAndProfit[0];
        BigDecimal totalProfit = costAndProfit[1];

        Double profitMargin = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                ? totalProfit.divide(totalRevenue, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        return RevenueStatsDTO.create(
                totalRevenue,
                totalOrders,
                avgOrderValue,
                totalProfit,
                totalCost,
                profitMargin);
    }

    @Override
    public RevenueChartDataDTO getRevenueChartData(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            String groupBy) {

        List<Order> orders = getFilteredOrders(startDate, endDate, status, null, null);

        Map<String, List<Order>> groupedOrders = new LinkedHashMap<>();

        switch (groupBy.toUpperCase()) {
            case "DAY":
                groupedOrders = groupByDay(orders, startDate, endDate);
                break;
            case "WEEK":
                groupedOrders = groupByWeek(orders, startDate, endDate);
                break;
            case "MONTH":
                groupedOrders = groupByMonth(orders, startDate, endDate);
                break;
            default:
                groupedOrders = groupByDay(orders, startDate, endDate);
        }

        List<String> labels = new ArrayList<>(groupedOrders.keySet());
        List<BigDecimal> revenueData = new ArrayList<>();
        List<BigDecimal> profitData = new ArrayList<>();
        List<Long> orderCountData = new ArrayList<>();

        for (List<Order> groupOrders : groupedOrders.values()) {
            BigDecimal revenue = groupOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);

            BigDecimal[] costAndProfit = calculateCostAndProfit(groupOrders);
            BigDecimal profit = costAndProfit[1];

            revenueData.add(revenue);
            profitData.add(profit);
            orderCountData.add((long) groupOrders.size());
        }

        return new RevenueChartDataDTO(labels, revenueData, profitData, orderCountData);
    }

    @Override
    public Page<RevenueByOrderDTO> getRevenueByOrders(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Pageable pageable) {

        List<Order> orders = getFilteredOrders(startDate, endDate, status, null, null);

        List<RevenueByOrderDTO> orderDTOs = orders.stream()
                .map(this::mapToRevenueByOrderDTO)
                .sorted((a, b) -> b.deliveryDate().compareTo(a.deliveryDate()))
                .collect(Collectors.toList());

        int start = (int) pageable.getOffset();
        int end = Math.min((start + pageable.getPageSize()), orderDTOs.size());

        List<RevenueByOrderDTO> pageContent = orderDTOs.subList(start, end);

        return new PageImpl<>(pageContent, pageable, orderDTOs.size());
    }

    @Override
    public List<RevenueByProductDTO> getRevenueByProducts(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Long categoryId) {

        List<Order> orders = getFilteredOrders(startDate, endDate, status, categoryId, null);

        // Group order items by product
        Map<Long, List<OrderItem>> itemsByProduct = new HashMap<>();

        for (Order order : orders) {
            for (OrderItem item : order.getItems()) {
                if (item.getProduct() != null) {
                    itemsByProduct.computeIfAbsent(item.getProduct().getId(), k -> new ArrayList<>())
                            .add(item);
                }
            }
        }

        return itemsByProduct.entrySet().stream()
                .map(entry -> mapToRevenueByProductDTO(entry.getKey(), entry.getValue()))
                .filter(Objects::nonNull)
                .sorted((a, b) -> b.totalRevenue().compareTo(a.totalRevenue()))
                .collect(Collectors.toList());
    }

    @Override
    public ProfitAnalysisDTO getProfitAnalysis(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status) {

        List<RevenueByProductDTO> products = getRevenueByProducts(startDate, endDate, status, null);

        BigDecimal totalRevenue = products.stream()
                .map(RevenueByProductDTO::totalRevenue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalProfit = products.stream()
                .map(RevenueByProductDTO::totalProfit)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Double overallMargin = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                ? totalProfit.divide(totalRevenue, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        // Top 5 profitable products
        List<ProductProfitDTO> topProfitable = products.stream()
                .sorted((a, b) -> b.profitMarginPercent().compareTo(a.profitMarginPercent()))
                .limit(5)
                .map(p -> new ProductProfitDTO(
                        p.productId(),
                        p.productName(),
                        p.totalRevenue(),
                        p.totalProfit(),
                        p.profitMarginPercent()))
                .collect(Collectors.toList());

        // Bottom 5 least profitable products
        List<ProductProfitDTO> leastProfitable = products.stream()
                .sorted((a, b) -> a.profitMarginPercent().compareTo(b.profitMarginPercent()))
                .limit(5)
                .map(p -> new ProductProfitDTO(
                        p.productId(),
                        p.productName(),
                        p.totalRevenue(),
                        p.totalProfit(),
                        p.profitMarginPercent()))
                .collect(Collectors.toList());

        // Negative margin products
        List<ProductProfitDTO> negativeMargin = products.stream()
                .filter(p -> p.profitMarginPercent() < 0)
                .map(p -> new ProductProfitDTO(
                        p.productId(),
                        p.productName(),
                        p.totalRevenue(),
                        p.totalProfit(),
                        p.profitMarginPercent()))
                .collect(Collectors.toList());

        return new ProfitAnalysisDTO(
                overallMargin,
                totalRevenue,
                totalProfit,
                topProfitable,
                leastProfitable,
                negativeMargin);
    }

    @Override
    public List<CancelledOrderDTO> getCancelledOrders(
            LocalDateTime startDate,
            LocalDateTime endDate) {

        return orderRepository.findAll().stream()
                .filter(o -> o.getStatus() == Order.Status.CANCELLED || o.getStatus() == Order.Status.RETURNED)
                .filter(o -> isInDateRange(o.getCreatedAt(), startDate, endDate))
                .map(order -> new CancelledOrderDTO(
                        order.getId(),
                        order.getOrderNumber(),
                        order.getStatus().name(),
                        order.getTotalAmount(),
                        order.getCancelReason(),
                        order.getUser().getFirstName() + " " + order.getUser().getLastName(),
                        order.getUpdatedAt()))
                .sorted((a, b) -> b.cancelledAt().compareTo(a.cancelledAt()))
                .collect(Collectors.toList());
    }

    @Override
    public byte[] exportToExcel(LocalDateTime startDate, LocalDateTime endDate, Order.Status status) {
        try (Workbook workbook = new XSSFWorkbook(); ByteArrayOutputStream out = new ByteArrayOutputStream()) {

            // Summary Sheet
            Sheet summarySheet = workbook.createSheet("Tổng Quan");
            createSummarySheet(summarySheet, startDate, endDate, status);

            // Orders Sheet
            Sheet ordersSheet = workbook.createSheet("Đơn Hàng");
            createOrdersSheet(ordersSheet, startDate, endDate, status);

            // Products Sheet
            Sheet productsSheet = workbook.createSheet("Sản Phẩm");
            createProductsSheet(productsSheet, startDate, endDate, status);

            workbook.write(out);
            return out.toByteArray();

        } catch (Exception e) {
            throw new RuntimeException("Lỗi khi tạo file Excel: " + e.getMessage(), e);
        }
    }

    @Override
    public byte[] exportToCsv(LocalDateTime startDate, LocalDateTime endDate, Order.Status status) {
        StringBuilder csv = new StringBuilder();

        // CSV Header
        csv.append("Mã Đơn,Ngày Giao,Khách Hàng,Tổng Tiền,Giá Vốn,Lợi Nhuận,Biên Lợi Nhuận (%)\n");

        List<Order> orders = getFilteredOrders(startDate, endDate, status, null, null);

        for (Order order : orders) {
            RevenueByOrderDTO dto = mapToRevenueByOrderDTO(order);
            csv.append(String.format("%s,%s,%s,%s,%s,%s,%.2f\n",
                    dto.orderNumber(),
                    dto.deliveryDate(),
                    dto.customerName(),
                    dto.totalAmount(),
                    dto.costPrice(),
                    dto.profit(),
                    dto.profitMarginPercent()));
        }

        return csv.toString().getBytes();
    }

    // ==================== HELPER METHODS ====================

    private List<Order> getFilteredOrders(
            LocalDateTime startDate,
            LocalDateTime endDate,
            Order.Status status,
            Long categoryId,
            Long productId) {

        return orderRepository.findAll().stream()
                .filter(o -> status == null || o.getStatus() == status)
                .filter(o -> isInDateRange(o.getUpdatedAt(), startDate, endDate))
                .filter(o -> categoryId == null || hasCategory(o, categoryId))
                .filter(o -> productId == null || hasProduct(o, productId))
                .collect(Collectors.toList());
    }

    private boolean isInDateRange(LocalDateTime date, LocalDateTime start, LocalDateTime end) {
        if (date == null)
            return false;
        if (start != null && date.isBefore(start))
            return false;
        if (end != null && date.isAfter(end))
            return false;
        return true;
    }

    private boolean hasCategory(Order order, Long categoryId) {
        return order.getItems().stream()
                .anyMatch(item -> item.getProduct() != null &&
                        item.getProduct().getCategory() != null &&
                        item.getProduct().getCategory().getId().equals(categoryId));
    }

    private boolean hasProduct(Order order, Long productId) {
        return order.getItems().stream()
                .anyMatch(item -> item.getProduct() != null &&
                        item.getProduct().getId().equals(productId));
    }

    private BigDecimal[] calculateCostAndProfit(List<Order> orders) {
        BigDecimal totalCost = BigDecimal.ZERO;
        BigDecimal totalRevenue = BigDecimal.ZERO;

        for (Order order : orders) {
            totalRevenue = totalRevenue.add(order.getTotalAmount());

            for (OrderItem item : order.getItems()) {
                BigDecimal itemCost = getItemCostPrice(item);
                BigDecimal itemTotalCost = itemCost.multiply(BigDecimal.valueOf(item.getQuantity()));
                totalCost = totalCost.add(itemTotalCost);
            }
        }

        BigDecimal totalProfit = totalRevenue.subtract(totalCost);
        return new BigDecimal[] { totalCost, totalProfit };
    }

    private BigDecimal getItemCostPrice(OrderItem item) {
        // Priority 1: Use current cost price from product variant (most accurate per-variant)
        if (item.getProductVariant() != null && item.getProductVariant().getCostPrice() != null) {
            return item.getProductVariant().getCostPrice();
        }

        // Priority 2: Use current cost price from parent product
        if (item.getProduct() != null && item.getProduct().getCostPrice() != null) {
            return item.getProduct().getCostPrice();
        }

        // Priority 3: Fall back to stored cost price at time of sale
        if (item.getCostPrice() != null) {
            return item.getCostPrice();
        }

        // Default: estimate 70% of selling price as cost
        return item.getPrice().multiply(BigDecimal.valueOf(0.7));
    }

    private RevenueByOrderDTO mapToRevenueByOrderDTO(Order order) {
        BigDecimal cost = order.getItems().stream()
                .map(item -> getItemCostPrice(item).multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal profit = order.getTotalAmount().subtract(cost);

        Double profitMargin = order.getTotalAmount().compareTo(BigDecimal.ZERO) > 0
                ? profit.divide(order.getTotalAmount(), 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        return new RevenueByOrderDTO(
                order.getId(),
                order.getOrderNumber(),
                order.getUpdatedAt(),
                order.getUser().getFirstName() + " " + order.getUser().getLastName(),
                order.getUser().getEmail(),
                order.getTotalAmount(),
                cost,
                profit,
                profitMargin,
                order.getItems().size());
    }

    private RevenueByProductDTO mapToRevenueByProductDTO(Long productId, List<OrderItem> items) {
        if (items.isEmpty())
            return null;

        Product product = items.get(0).getProduct();
        if (product == null)
            return null;

        Integer totalQty = items.stream()
                .mapToInt(OrderItem::getQuantity)
                .sum();

        BigDecimal totalRevenue = items.stream()
                .map(OrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalCost = items.stream()
                .map(item -> getItemCostPrice(item).multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalProfit = totalRevenue.subtract(totalCost);

        Double profitMargin = totalRevenue.compareTo(BigDecimal.ZERO) > 0
                ? totalProfit.divide(totalRevenue, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        // Group by variant
        Map<Long, List<OrderItem>> itemsByVariant = items.stream()
                .filter(item -> item.getProductVariant() != null)
                .collect(Collectors.groupingBy(item -> item.getProductVariant().getId()));

        List<ProductVariantRevenueDTO> variants = itemsByVariant.entrySet().stream()
                .map(entry -> mapToVariantRevenueDTO(entry.getKey(), entry.getValue()))
                .filter(Objects::nonNull)
                .collect(Collectors.toList());

        Boolean lowStock = product.getStockQuantity() != null &&
                product.getMinStockLevel() != null &&
                product.getStockQuantity() < product.getMinStockLevel();

        return new RevenueByProductDTO(
                product.getId(),
                product.getName(),
                product.getSku(),
                product.getCategory() != null ? product.getCategory().getName() : null,
                totalQty,
                totalRevenue,
                totalCost,
                totalProfit,
                profitMargin,
                product.getStockQuantity(),
                lowStock,
                variants);
    }

    private ProductVariantRevenueDTO mapToVariantRevenueDTO(Long variantId, List<OrderItem> items) {
        if (items.isEmpty())
            return null;

        ProductVariant variant = items.get(0).getProductVariant();
        if (variant == null)
            return null;

        Integer totalQty = items.stream()
                .mapToInt(OrderItem::getQuantity)
                .sum();

        BigDecimal revenue = items.stream()
                .map(OrderItem::getTotalPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal cost = items.stream()
                .map(item -> getItemCostPrice(item).multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal profit = revenue.subtract(cost);

        Double profitMargin = revenue.compareTo(BigDecimal.ZERO) > 0
                ? profit.divide(revenue, 4, RoundingMode.HALF_UP)
                        .multiply(BigDecimal.valueOf(100)).doubleValue()
                : 0.0;

        return new ProductVariantRevenueDTO(
                variant.getId(),
                variant.getName(),
                variant.getSize(),
                variant.getColor(),
                totalQty,
                revenue,
                cost,
                profit,
                profitMargin,
                variant.getStockQuantity());
    }

    private Map<String, List<Order>> groupByDay(List<Order> orders, LocalDateTime start, LocalDateTime end) {
        Map<String, List<Order>> grouped = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM");

        LocalDate currentDate = start.toLocalDate();
        LocalDate endDate = end.toLocalDate();

        while (!currentDate.isAfter(endDate)) {
            String label = currentDate.format(formatter);
            LocalDate finalDate = currentDate;

            List<Order> dayOrders = orders.stream()
                    .filter(o -> o.getUpdatedAt().toLocalDate().equals(finalDate))
                    .collect(Collectors.toList());

            grouped.put(label, dayOrders);
            currentDate = currentDate.plusDays(1);
        }

        return grouped;
    }

    private Map<String, List<Order>> groupByWeek(List<Order> orders, LocalDateTime start, LocalDateTime end) {
        Map<String, List<Order>> grouped = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM");

        LocalDate currentDate = start.toLocalDate().with(TemporalAdjusters.previousOrSame(java.time.DayOfWeek.MONDAY));
        LocalDate endDate = end.toLocalDate();

        while (!currentDate.isAfter(endDate)) {
            LocalDate weekEnd = currentDate.plusDays(6);
            String label = currentDate.format(formatter) + " - " + weekEnd.format(formatter);

            LocalDate finalStart = currentDate;
            LocalDate finalEnd = weekEnd;

            List<Order> weekOrders = orders.stream()
                    .filter(o -> !o.getUpdatedAt().toLocalDate().isBefore(finalStart) &&
                            !o.getUpdatedAt().toLocalDate().isAfter(finalEnd))
                    .collect(Collectors.toList());

            grouped.put(label, weekOrders);
            currentDate = currentDate.plusWeeks(1);
        }

        return grouped;
    }

    private Map<String, List<Order>> groupByMonth(List<Order> orders, LocalDateTime start, LocalDateTime end) {
        Map<String, List<Order>> grouped = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MM/yyyy");

        LocalDate currentDate = start.toLocalDate().with(TemporalAdjusters.firstDayOfMonth());
        LocalDate endDate = end.toLocalDate();

        while (!currentDate.isAfter(endDate)) {
            String label = currentDate.format(formatter);

            int month = currentDate.getMonthValue();
            int year = currentDate.getYear();

            List<Order> monthOrders = orders.stream()
                    .filter(o -> o.getUpdatedAt().getMonthValue() == month &&
                            o.getUpdatedAt().getYear() == year)
                    .collect(Collectors.toList());

            grouped.put(label, monthOrders);
            currentDate = currentDate.plusMonths(1);
        }

        return grouped;
    }

    // Excel export helper methods
    private void createSummarySheet(Sheet sheet, LocalDateTime start, LocalDateTime end, Order.Status status) {
        RevenueStatsDTO stats = getRevenueSummary(start, end, status, null, null);

        Row headerRow = sheet.createRow(0);
        headerRow.createCell(0).setCellValue("CHỈ SỐ");
        headerRow.createCell(1).setCellValue("GIÁ TRỊ");

        int rowNum = 1;
        createDataRow(sheet, rowNum++, "Tổng Doanh Thu", stats.totalRevenue().toString());
        createDataRow(sheet, rowNum++, "Tổng Đơn Hàng", stats.totalOrders().toString());
        createDataRow(sheet, rowNum++, "Giá Trị Đơn TB", stats.avgOrderValue().toString());
        createDataRow(sheet, rowNum++, "Tổng Lợi Nhuận", stats.totalProfit().toString());
        createDataRow(sheet, rowNum++, "Biên Lợi Nhuận (%)", String.format("%.2f%%", stats.profitMarginPercent()));
    }

    private void createOrdersSheet(Sheet sheet, LocalDateTime start, LocalDateTime end, Order.Status status) {
        Row headerRow = sheet.createRow(0);
        headerRow.createCell(0).setCellValue("Mã Đơn");
        headerRow.createCell(1).setCellValue("Ngày Giao");
        headerRow.createCell(2).setCellValue("Khách Hàng");
        headerRow.createCell(3).setCellValue("Tổng Tiền");
        headerRow.createCell(4).setCellValue("Giá Vốn");
        headerRow.createCell(5).setCellValue("Lợi Nhuận");
        headerRow.createCell(6).setCellValue("Biên LN (%)");

        List<Order> orders = getFilteredOrders(start, end, status, null, null);
        int rowNum = 1;

        for (Order order : orders) {
            RevenueByOrderDTO dto = mapToRevenueByOrderDTO(order);
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(dto.orderNumber());
            row.createCell(1).setCellValue(dto.deliveryDate().toString());
            row.createCell(2).setCellValue(dto.customerName());
            row.createCell(3).setCellValue(dto.totalAmount().doubleValue());
            row.createCell(4).setCellValue(dto.costPrice().doubleValue());
            row.createCell(5).setCellValue(dto.profit().doubleValue());
            row.createCell(6).setCellValue(dto.profitMarginPercent());
        }
    }

    private void createProductsSheet(Sheet sheet, LocalDateTime start, LocalDateTime end, Order.Status status) {
        Row headerRow = sheet.createRow(0);
        headerRow.createCell(0).setCellValue("Sản Phẩm");
        headerRow.createCell(1).setCellValue("SKU");
        headerRow.createCell(2).setCellValue("SL Bán");
        headerRow.createCell(3).setCellValue("Doanh Thu");
        headerRow.createCell(4).setCellValue("Giá Vốn");
        headerRow.createCell(5).setCellValue("Lợi Nhuận");
        headerRow.createCell(6).setCellValue("Biên LN (%)");

        List<RevenueByProductDTO> products = getRevenueByProducts(start, end, status, null);
        int rowNum = 1;

        for (RevenueByProductDTO product : products) {
            Row row = sheet.createRow(rowNum++);
            row.createCell(0).setCellValue(product.productName());
            row.createCell(1).setCellValue(product.productSku());
            row.createCell(2).setCellValue(product.totalQuantitySold());
            row.createCell(3).setCellValue(product.totalRevenue().doubleValue());
            row.createCell(4).setCellValue(product.totalCost().doubleValue());
            row.createCell(5).setCellValue(product.totalProfit().doubleValue());
            row.createCell(6).setCellValue(product.profitMarginPercent());
        }
    }

    private void createDataRow(Sheet sheet, int rowNum, String label, String value) {
        Row row = sheet.createRow(rowNum);
        row.createCell(0).setCellValue(label);
        row.createCell(1).setCellValue(value);
    }
}
