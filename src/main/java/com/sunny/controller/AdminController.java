package com.sunny.controller;

import com.sunny.dto.CategoryDTO;
import com.sunny.dto.CreateStaffRequest;
import com.sunny.dto.UserDTO;
import com.sunny.dto.productdto.*;
import com.sunny.entity.*;
import com.sunny.repository.CategoryRepository;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.OrderItemRepository;
import com.sunny.repository.ProductImageRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.ProductVariantRepository;
import com.sunny.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@Transactional
public class AdminController {

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductImageRepository productImageRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductVariantRepository productVariantRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final com.sunny.service.NotificationService notificationService;
    private final com.sunny.service.RevenueService revenueService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalProducts = productRepository.count();
        long totalUsers = userRepository.count();

        // Time ranges
        LocalDateTime todayStart = LocalDateTime.now().with(LocalTime.MIN);
        LocalDateTime todayEnd = LocalDateTime.now().with(LocalTime.MAX);
        LocalDateTime yesterdayStart = todayStart.minusDays(1);
        LocalDateTime yesterdayEnd = todayEnd.minusDays(1);

        // --- TODAY STATS ---
        com.sunny.dto.RevenueStatsDTO revenueToday = revenueService.getRevenueSummary(todayStart, todayEnd, Order.Status.DELIVERED, null, null);
        long ordersToday = orderRepository.countByCreatedAtBetween(todayStart, todayEnd);
        long productsToday = productRepository.countByCreatedAtBetween(todayStart, todayEnd);
        long usersToday = userRepository.countByCreatedAtBetween(todayStart, todayEnd);

        // --- YESTERDAY STATS ---
        com.sunny.dto.RevenueStatsDTO revenueYesterday = revenueService.getRevenueSummary(yesterdayStart, yesterdayEnd, Order.Status.DELIVERED, null, null);
        long ordersYesterday = orderRepository.countByCreatedAtBetween(yesterdayStart, yesterdayEnd);
        long productsYesterday = productRepository.countByCreatedAtBetween(yesterdayStart, yesterdayEnd);
        long usersYesterday = userRepository.countByCreatedAtBetween(yesterdayStart, yesterdayEnd);

        // Count users by role (Total)
        long totalCustomers = userRepository.findAll().stream()
                .filter(user -> user.getRole() == User.Role.CUSTOMER)
                .count();
        long totalStaff = userRepository.findAll().stream()
                .filter(user -> user.getRole() == User.Role.STAFF)
                .count();

        // --- CALCULATE GROWTH % ---
        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", ordersToday);
        stats.put("totalUsers", totalUsers);
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalStaff", totalStaff);
        stats.put("totalRevenue", revenueToday.totalRevenue().doubleValue());

        stats.put("revenueChangePercent", calculateGrowth(revenueToday.totalRevenue().doubleValue(), revenueYesterday.totalRevenue().doubleValue()));
        stats.put("orderChangePercent", calculateGrowth((double) ordersToday, (double) ordersYesterday));
        stats.put("productChangePercent", calculateGrowth((double) productsToday, (double) productsYesterday));
        stats.put("userChangePercent", calculateGrowth((double) usersToday, (double) usersYesterday));

        return ResponseEntity.ok(stats);
    }

    private double calculateGrowth(double today, double yesterday) {
        if (yesterday == 0) {
            return today > 0 ? 100.0 : 0.0;
        }
        return ((today - yesterday) / yesterday) * 100.0;
    }

    @GetMapping("/dashboard/revenue-chart")
    public ResponseEntity<com.sunny.dto.RevenueChartDataDTO> getRevenueChartData(
            @RequestParam(defaultValue = "WEEK") String period) {
        
        LocalDateTime endDate = LocalDateTime.now();
        LocalDateTime startDate;
        String groupBy = "DAY";

        switch (period.toUpperCase()) {
            case "WEEK":
                startDate = endDate.minusDays(6).toLocalDate().atStartOfDay();
                groupBy = "DAY";
                break;
            case "MONTH":
                startDate = endDate.minusDays(29).toLocalDate().atStartOfDay();
                groupBy = "DAY";
                break;
            case "YEAR":
                startDate = endDate.minusMonths(11).withDayOfMonth(1).toLocalDate().atStartOfDay();
                groupBy = "MONTH";
                break;
            default:
                startDate = endDate.minusDays(6).toLocalDate().atStartOfDay();
        }

        com.sunny.dto.RevenueChartDataDTO chartData = revenueService.getRevenueChartData(
                startDate, endDate, Order.Status.DELIVERED, groupBy);

        return ResponseEntity.ok(chartData);
    }

    // ========== USER MANAGEMENT ==========

    @GetMapping("/users")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        List<User> users = userRepository.findAll();

        List<UserDTO> userDTOs = users.stream()
                .map(this::mapToUserDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(userDTOs);
    }

    @PostMapping("/users/staff")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createStaff(
            @Valid @RequestBody CreateStaffRequest request,
            org.springframework.security.core.Authentication authentication) {

        // Check if email already exists
        if (userRepository.findByEmail(request.email()).isPresent()) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Email đã tồn tại trong hệ thống");
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }

        // Get current admin user
        String adminEmail = authentication.getName();
        User adminUser = userRepository.findByEmail(adminEmail).orElse(null);

        // Create new staff user
        User staff = new User();
        staff.setEmail(request.email());
        staff.setUsername(request.email().split("@")[0]); // Use email prefix as username
        staff.setFirstName(request.firstName());
        staff.setLastName(request.lastName());
        staff.setPhone(request.phone());
        staff.setPassword(passwordEncoder.encode(request.password()));
        staff.setRole(User.Role.STAFF);
        staff.setProvider(User.AuthProvider.LOCAL);
        staff.setIsActive(true);
        staff.setMustChangePassword(true);
        staff.setCreatedBy(adminUser);

        staff = userRepository.save(staff);

        notificationService.createNotification(
                staff,
                "Chào mừng bạn",
                "Tài khoản nhân viên của bạn đã được tạo. Vui lòng đổi mật khẩu trong lần đăng nhập đầu tiên.",
                "SYSTEM",
                "/staff/profile");

        return ResponseEntity.status(HttpStatus.CREATED).body(mapToUserDTO(staff));
    }

    @DeleteMapping("/users/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        // Prevent deleting admin accounts
        if (user.getRole() == User.Role.ADMIN) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Không thể xóa tài khoản Admin");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        // Check for existing orders
        if (orderRepository.countByUserId(id) > 0) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Không thể xóa người dùng này vì đã có dữ liệu đơn hàng liên kết");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }

        userRepository.delete(user);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa người dùng thành công");
        return ResponseEntity.ok(response);
    }

    @PatchMapping("/users/{id}/toggle-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> toggleUserStatus(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Người dùng không tồn tại"));

        // Prevent locking admin accounts
        if (user.getRole() == User.Role.ADMIN) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Không thể khóa tài khoản Admin");
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(error);
        }

        user.setIsActive(!Boolean.TRUE.equals(user.getIsActive()));
        userRepository.save(user);

        return ResponseEntity.ok(mapToUserDTO(user));
    }

    // ========== PRODUCT MANAGEMENT ==========

    @GetMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminProductDTO>> getAllProducts(
            @RequestParam(required = false) String search) {
        List<Product> products;

        if (search != null && !search.trim().isEmpty()) {
            String searchKeyword = search.trim().toLowerCase();
            products = productRepository.findAll().stream()
                    .filter(p -> p.getName().toLowerCase().contains(searchKeyword) ||
                            (p.getSku() != null && p.getSku().toLowerCase().contains(searchKeyword)) ||
                            (p.getDescription() != null && p.getDescription().toLowerCase().contains(searchKeyword)))
                    .collect(Collectors.toList());
        } else {
            products = productRepository.findAll();
        }

        List<AdminProductDTO> productDTOs = products.stream()
                .map(this::mapToAdminDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(productDTOs);
    }

    @GetMapping("/products/low-stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AdminProductDTO>> getLowStockProducts(
            @RequestParam(defaultValue = "10") Integer threshold) {
        List<Product> products = productRepository.findByLowStock(threshold);
        List<AdminProductDTO> productDTOs = products.stream()
                .map(this::mapToAdminDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productDTOs);
    }

    @GetMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminProductDTO> getProductById(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại"));

        // Ensure lazy collections are initialized
        product.getImages().size();
        product.getVariants().size();

        return ResponseEntity.ok(mapToAdminDTO(product));
    }

    @PostMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminProductDTO> createProduct(@Valid @RequestBody CreateProductRequest request) {
        // Check if SKU already exists
        if (productRepository.findBySku(request.sku()).isPresent()) {
            throw new RuntimeException("SKU đã tồn tại trong hệ thống");
        }

        Product product = new Product();
        product.setName(request.name());
        product.setSku(request.sku());
        product.setSlug(generateSlug(request.name()));
        product.setPrice(request.price());
        product.setSalePrice(request.salePrice());
        product.setStockQuantity(request.stockQuantity() != null ? request.stockQuantity() : 0);

        // Handle categories
        if (request.categoryIds() != null && !request.categoryIds().isEmpty()) {
            java.util.Set<Category> allCategories = new java.util.HashSet<>();
            for (Long catId : request.categoryIds()) {
                categoryRepository.findById(catId).ifPresent(cat -> {
                    allCategories.add(cat);
                    allCategories.addAll(getAllParents(cat));
                });
            }
            if (allCategories.isEmpty()) {
                throw new RuntimeException("Danh mục không tồn tại");
            }
            product.setCategories(allCategories);
            // Keep the first one from the request for the old column compatibility
            product.setCategory(categoryRepository.findById(request.categoryIds().get(0)).orElse(null));
        } else if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));
            product.setCategory(category);
            product.getCategories().add(category);
            product.getCategories().addAll(getAllParents(category));
        } else {
            throw new RuntimeException("Sản phẩm phải thuộc ít nhất một danh mục");
        }
        product.setDescription(request.description());
        product.setMaterialAndCare(request.materialAndCare());
        product.setSizeGuide(request.sizeGuide());
        product.setShortDescription(request.shortDescription());
        product.setBrand(request.brand());
        product.setMinStockLevel(request.minStockLevel() != null ? request.minStockLevel() : 5);
        product.setWeight(request.weight());
        product.setDimensions(request.dimensions());
        product.setIsActive(request.isActive() != null ? request.isActive() : true);
        product.setIsFeatured(request.isFeatured() != null ? request.isFeatured() : false);
        product.setIsNew(request.isNew() != null ? request.isNew() : false);

        // Process variants
        updateVariants(product, request.variants());

        // Add images if provided
        if (request.imageUrls() != null && !request.imageUrls().isEmpty()) {
            for (int i = 0; i < request.imageUrls().size(); i++) {
                String url = request.imageUrls().get(i);
                if (url != null && !url.trim().isEmpty()) {
                    ProductImage image = new ProductImage();
                    image.setProduct(product);
                    image.setImageUrl(url.trim());
                    image.setIsPrimary(i == 0); // First image is primary
                    image.setSortOrder(i);
                    product.getImages().add(image);
                }
            }
        }

        product = productRepository.save(product);

        notificationService.createNotificationForRole(
                User.Role.STAFF,
                "Sản phẩm mới",
                "Sản phẩm '" + product.getName() + "' vừa được thêm vào hệ thống.",
                "PRODUCT_NEW",
                "/staff/products");

        notificationService.createNotificationForRole(
                User.Role.ADMIN,
                "Sản phẩm mới",
                "Sản phẩm '" + product.getName() + "' vừa được thêm vào hệ thống.",
                "PRODUCT_NEW",
                "/admin/products");

        return ResponseEntity.status(HttpStatus.CREATED).body(mapToAdminDTO(product));
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AdminProductDTO> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại"));

        // Check SKU uniqueness if changed
        if (request.sku() != null && !request.sku().equals(product.getSku())) {
            if (productRepository.findBySku(request.sku()).isPresent()) {
                throw new RuntimeException("SKU đã tồn tại trong hệ thống");
            }
            product.setSku(request.sku());
        }

        if (request.name() != null && !request.name().equals(product.getName())) {
            product.setName(request.name());
            product.setSlug(generateSlug(request.name()));
        }
        if (request.price() != null)
            product.setPrice(request.price());
        if (request.salePrice() != null)
            product.setSalePrice(request.salePrice());
        if (request.stockQuantity() != null)
            product.setStockQuantity(request.stockQuantity());
        if (request.categoryIds() != null && !request.categoryIds().isEmpty()) {
            java.util.Set<Category> allCategories = new java.util.HashSet<>();
            for (Long catId : request.categoryIds()) {
                categoryRepository.findById(catId).ifPresent(cat -> {
                    allCategories.add(cat);
                    allCategories.addAll(getAllParents(cat));
                });
            }
            product.getCategories().clear();
            product.getCategories().addAll(allCategories);
            if (!request.categoryIds().isEmpty()) {
                product.setCategory(categoryRepository.findById(request.categoryIds().get(0)).orElse(null));
            }
        } else if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));
            product.setCategory(category);
            product.getCategories().clear();
            product.getCategories().add(category);
            product.getCategories().addAll(getAllParents(category));
        }
        if (request.description() != null)
            product.setDescription(request.description());
        if (request.materialAndCare() != null)
            product.setMaterialAndCare(request.materialAndCare());
        if (request.sizeGuide() != null)
            product.setSizeGuide(request.sizeGuide());
        if (request.shortDescription() != null)
            product.setShortDescription(request.shortDescription());
        if (request.brand() != null)
            product.setBrand(request.brand());
        if (request.minStockLevel() != null)
            product.setMinStockLevel(request.minStockLevel());
        if (request.weight() != null)
            product.setWeight(request.weight());
        if (request.dimensions() != null)
            product.setDimensions(request.dimensions());
        if (request.isActive() != null)
            product.setIsActive(request.isActive());
        if (request.isFeatured() != null)
            product.setIsFeatured(request.isFeatured());
        if (request.isNew() != null)
            product.setIsNew(request.isNew());

        // Update images if provided - DO THIS BEFORE SAVING THE PRODUCT
        if (request.imageUrls() != null) {
            // Modify the collection directly to leverage orphanRemoval = true
            product.getImages().clear();

            for (int i = 0; i < request.imageUrls().size(); i++) {
                String url = request.imageUrls().get(i);
                if (url != null && !url.trim().isEmpty()) {
                    ProductImage image = new ProductImage();
                    image.setProduct(product);
                    image.setImageUrl(url.trim());
                    image.setIsPrimary(i == 0);
                    image.setSortOrder(i);
                    product.getImages().add(image);
                }
            }
        }

        // Process variants
        if (request.variants() != null) {
            updateVariants(product, request.variants());
        }

        product = productRepository.save(product);

        return ResponseEntity.ok(mapToAdminDTO(product));
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Sản phẩm không tồn tại"));

        // Check for existing order items
        if (orderItemRepository.countByProductId(id) > 0) {
            Map<String, String> error = new HashMap<>();
            error.put("message", "Không thể xóa sản phẩm này vì đã có dữ liệu đơn hàng liên kết");
            return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
        }

        productRepository.delete(product);

        Map<String, String> response = new HashMap<>();
        response.put("message", "Xóa sản phẩm thành công");
        return ResponseEntity.ok(response);
    }

    // Helper methods
    private AdminProductDTO mapToAdminDTO(Product product) {
        String imageUrl = product.getImages().stream()
                .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                .findFirst()
                .map(ProductImage::getImageUrl)
                .orElse(product.getImages().stream()
                        .findFirst()
                        .map(ProductImage::getImageUrl)
                        .orElse(null));

        String status = (product.getStockQuantity() != null && product.getStockQuantity() > 0)
                ? "In Stock"
                : "Out of Stock";

        List<ProductVariantDTO> variantDTOs = product.getVariants().stream()
                .map(v -> new ProductVariantDTO(
                        v.getId(),
                        v.getSku(),
                        v.getName(),
                        v.getSize(),
                        v.getColor(),
                        v.getPrice(),
                        v.getSalePrice(),
                        v.getCostPrice(),
                        v.getStockQuantity()))
                .collect(Collectors.toList());

        List<ProductImageDTO> imageDTOs = product.getImages().stream()
                .sorted(java.util.Comparator.comparing(ProductImage::getSortOrder,
                        java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())))
                .map(img -> new ProductImageDTO(
                        img.getId(),
                        img.getImageUrl(),
                        img.getIsPrimary(),
                        img.getSortOrder()))
                .collect(Collectors.toList());

        return new AdminProductDTO(
                product.getId(),
                product.getName(),
                product.getSlug(),
                product.getSku(),
                product.getPrice(),
                product.getSalePrice(),
                product.getStockQuantity(),
                imageUrl,
                imageDTOs,
                status,
                product.getIsActive(),
                product.getCategory() != null ? product.getCategory().getId() : null,
                product.getCategory() != null ? product.getCategory().getName() : null,
                product.getCategories().stream().map(Category::getId).collect(Collectors.toList()),
                product.getCategories().stream().map(Category::getName).collect(Collectors.toList()),
                product.getDescription(),
                product.getMaterialAndCare(),
                product.getSizeGuide(),
                product.getShortDescription(),
                product.getBrand(),
                product.getMinStockLevel(),
                product.getWeight(),
                product.getDimensions(),
                variantDTOs,
                product.getIsFeatured(),
                product.getIsNew());
    }

    private String generateSlug(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Product name cannot be empty");
        }

        String normalized = Normalizer.normalize(name, Normalizer.Form.NFD);
        Pattern pattern = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        String slug = pattern.matcher(normalized).replaceAll("")
                .toLowerCase()
                .replaceAll("[^a-z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .replaceAll("^-|-$", "");

        // Ensure uniqueness - exclude current product if updating
        String baseSlug = slug;
        int counter = 1;
        while (productRepository.findBySlug(slug).isPresent()) {
            slug = baseSlug + "-" + counter;
            counter++;
        }

        return slug;
    }

    private void updateVariants(Product product, List<ProductVariantDTO> variantDTOs) {
        if (variantDTOs == null || variantDTOs.isEmpty())
            return;

        // Map existing variants by ID for easy lookup
        Map<Long, ProductVariant> existingVariantsMap = product.getVariants().stream()
                .filter(v -> v.getId() != null)
                .collect(Collectors.toMap(ProductVariant::getId, v -> v));

        // Track updated/new IDs to handle deletions
        java.util.Set<Long> processedVariantIds = new java.util.HashSet<>();
        // Track SKUs in this request to detect duplicates within the request
        java.util.Set<String> skusInRequest = new java.util.HashSet<>();

        for (ProductVariantDTO dto : variantDTOs) {
            // Validate SKU uniqueness within the request
            if (dto.sku() == null || dto.sku().trim().isEmpty()) {
                throw new RuntimeException("Mã SKU của biến thể không được để trống");
            }
            String sku = dto.sku().trim().toUpperCase();
            if (skusInRequest.contains(sku)) {
                throw new RuntimeException("Mã SKU '" + sku + "' bị trùng lặp trong yêu cầu");
            }
            skusInRequest.add(sku);

            // Validate SKU uniqueness against database (excluding current product's other variants)
            java.util.Optional<ProductVariant> existingWithSku = productVariantRepository.findBySku(sku);
            if (existingWithSku.isPresent()) {
                ProductVariant found = existingWithSku.get();
                // If the SKU belongs to a variant of ANOTHER product, it's a conflict
                if (!found.getProduct().getId().equals(product.getId())) {
                    throw new RuntimeException("Mã SKU '" + sku + "' đã tồn tại ở sản phẩm khác: " + found.getProduct().getName());
                }
                // If we are updating an existing variant but the SKU belongs to a DIFFERENT variant of the SAME product
                if (dto.id() != null && !found.getId().equals(dto.id())) {
                    throw new RuntimeException("Mã SKU '" + sku + "' đã được sử dụng bởi biến thể khác của sản phẩm này");
                }
                // If this is a NEW variant (dto.id == null) but the SKU already exists in DB
                if (dto.id() == null) {
                    throw new RuntimeException("Mã SKU '" + sku + "' đã tồn tại trong hệ thống");
                }
            }

            ProductVariant variant;
            boolean isNew = false;
            if (dto.id() != null && existingVariantsMap.containsKey(dto.id())) {
                // Update existing
                variant = existingVariantsMap.get(dto.id());
                processedVariantIds.add(variant.getId());
            } else {
                // Create new
                variant = new ProductVariant();
                variant.setProduct(product);
                isNew = true;
            }

            variant.setSku(sku);
            variant.setName(dto.name());
            variant.setSize(dto.size());
            variant.setColor(dto.color());
            variant.setPrice(dto.price());
            variant.setSalePrice(dto.salePrice());
            variant.setCostPrice(dto.costPrice());
            variant.setStockQuantity(dto.stockQuantity() != null ? dto.stockQuantity() : 0);
            variant.setIsActive(true);

            if (isNew) {
                product.getVariants().add(variant);
            }
        }

        // Remove variants that were not in the request
        if (!existingVariantsMap.isEmpty()) {
            List<ProductVariant> variantsToRemove = product.getVariants().stream()
                    .filter(v -> v.getId() != null && !processedVariantIds.contains(v.getId()))
                    .toList();

            for (ProductVariant v : variantsToRemove) {
                if (orderItemRepository.countByProductVariantId(v.getId()) > 0) {
                    throw new RuntimeException(
                            "Không thể xóa biến thể " + (v.getName() != null ? v.getName() : v.getSku())
                                    + " vì đã có dữ liệu đơn hàng liên kết. Hãy vô hiệu hóa thay vì xóa.");
                }
            }
            product.getVariants().removeAll(variantsToRemove);
        }
    }

    private java.util.Set<Category> getAllParents(Category category) {
        java.util.Set<Category> parents = new java.util.HashSet<>();
        Category current = category.getParent();
        while (current != null) {
            parents.add(current);
            current = current.getParent();
        }
        return parents;
    }

    // ========== CATEGORY MANAGEMENT ==========

    @GetMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<CategoryDTO>> getAllCategories() {
        List<Category> categories = categoryRepository.findAll();
        Map<Long, Integer> productCounts = getProductCountsMap();
        
        List<CategoryDTO> categoryDTOs = categories.stream()
                .map(cat -> mapToCategoryDTO(cat, productCounts.getOrDefault(cat.getId(), 0)))
                .collect(Collectors.toList());
        return ResponseEntity.ok(categoryDTOs);
    }

    private Map<Long, Integer> getProductCountsMap() {
        List<Object[]> counts = productRepository.countProductsByCategory();
        Map<Long, Integer> countsMap = new HashMap<>();
        for (Object[] row : counts) {
            Number categoryId = (Number) row[0];
            Number count = (Number) row[1];
            countsMap.put(categoryId.longValue(), count.intValue());
        }
        return countsMap;
    }

    @GetMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategoryDTO> getCategoryById(@PathVariable Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));
        Map<Long, Integer> countsMap = getProductCountsMap();
        return ResponseEntity.ok(mapToCategoryDTO(category, countsMap.getOrDefault(id, 0)));
    }

    @PostMapping("/categories")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createCategory(@RequestBody Map<String, Object> request) {
        try {
            // Check if slug already exists
            String slug = (String) request.get("slug");
            if (slug != null && categoryRepository.findBySlug(slug).isPresent()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Slug đã tồn tại trong hệ thống");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
            }

            Category category = new Category();
            category.setName((String) request.get("name"));
            category.setSlug(slug);
            category.setDescription((String) request.get("description"));
            category.setImageUrl((String) request.get("imageUrl"));
            category.setIsActive(request.get("isActive") != null ? (Boolean) request.get("isActive") : true);
            category.setShowOnHomepage(request.get("showOnHomepage") != null ? (Boolean) request.get("showOnHomepage") : false);

            // Handle parent category
            if (request.get("parentId") != null) {
                Long parentId = ((Number) request.get("parentId")).longValue();
                Category parent = categoryRepository.findById(parentId)
                        .orElseThrow(() -> new RuntimeException("Danh mục cha không tồn tại"));
                category.setParent(parent);
            }

            category = categoryRepository.save(category);
            return ResponseEntity.status(HttpStatus.CREATED).body(mapToCategoryDTO(category, 0));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @PutMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateCategory(@PathVariable Long id, @RequestBody Map<String, Object> request) {
        try {
            Category category = categoryRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));

            // Check slug uniqueness if changed
            String newSlug = (String) request.get("slug");
            if (newSlug != null && !newSlug.equals(category.getSlug())) {
                if (categoryRepository.findBySlug(newSlug).isPresent()) {
                    Map<String, String> error = new HashMap<>();
                    error.put("message", "Slug đã tồn tại trong hệ thống");
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
                }
                category.setSlug(newSlug);
            }

            if (request.get("name") != null) {
                category.setName((String) request.get("name"));
            }
            if (request.get("description") != null) {
                category.setDescription((String) request.get("description"));
            }
            if (request.get("imageUrl") != null) {
                category.setImageUrl((String) request.get("imageUrl"));
            }
            if (request.get("isActive") != null) {
                category.setIsActive((Boolean) request.get("isActive"));
            }
            if (request.get("showOnHomepage") != null) {
                category.setShowOnHomepage((Boolean) request.get("showOnHomepage"));
            }

            // Handle parent category update
            if (request.containsKey("parentId")) {
                if (request.get("parentId") != null) {
                    Long parentId = ((Number) request.get("parentId")).longValue();

                    // Prevent setting itself as parent
                    if (parentId.equals(id)) {
                        Map<String, String> error = new HashMap<>();
                        error.put("message", "Danh mục không thể là cha của chính nó");
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
                    }

                    Category parent = categoryRepository.findById(parentId)
                            .orElseThrow(() -> new RuntimeException("Danh mục cha không tồn tại"));
                    category.setParent(parent);
                } else {
                    category.setParent(null);
                }
            }

            category = categoryRepository.save(category);
            return ResponseEntity.ok(mapToCategoryDTO(category, getProductCountsMap().getOrDefault(category.getId(), 0)));
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    @DeleteMapping("/categories/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        try {
            Category category = categoryRepository.findById(id)
                    .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));

            // Check if category has products
            long productCount = productRepository.findAll().stream()
                    .filter(p -> p.getCategory() != null && p.getCategory().getId().equals(id))
                    .count();

            if (productCount > 0) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Không thể xóa danh mục này vì đang có " + productCount + " sản phẩm");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
            }

            // Check if category has children
            if (!category.getChildren().isEmpty()) {
                Map<String, String> error = new HashMap<>();
                error.put("message", "Không thể xóa danh mục cha khi còn danh mục con");
                return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
            }

            categoryRepository.delete(category);

            Map<String, String> response = new HashMap<>();
            response.put("message", "Xóa danh mục thành công");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("message", e.getMessage());
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
        }
    }

    private CategoryDTO mapToCategoryDTO(Category category, Integer productCount) {
        return new CategoryDTO(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getImageUrl(),
                category.getParent() != null ? category.getParent().getId() : null,
                category.getIsActive(),
                category.getShowOnHomepage(),
                productCount,
                category.getCreatedAt(),
                category.getUpdatedAt());
    }

    private UserDTO mapToUserDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getPhone(),
                user.getAvatarUrl(),
                user.getGoogleId(),
                user.getProvider() != null ? user.getProvider().name() : null,
                user.getRole() != null ? user.getRole().name() : null,
                user.getIsActive(),
                user.getMustChangePassword(),
                user.getLastLoginAt(),
                user.getCreatedBy() != null ? user.getCreatedBy().getId() : null,
                user.getCreatedAt(),
                user.getUpdatedAt());
    }
}
