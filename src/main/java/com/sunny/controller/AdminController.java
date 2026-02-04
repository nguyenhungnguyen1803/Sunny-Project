package com.sunny.controller;

import com.sunny.dto.CreateStaffRequest;
import com.sunny.dto.UserDTO;
import com.sunny.dto.productdto.*;
import com.sunny.entity.Category;
import com.sunny.entity.Product;
import com.sunny.entity.ProductImage;
import com.sunny.entity.ProductVariant;
import com.sunny.entity.User;
import com.sunny.repository.CategoryRepository;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.OrderItemRepository;
import com.sunny.repository.ProductImageRepository;
import com.sunny.repository.ProductRepository;
import com.sunny.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.text.Normalizer;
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
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    private final com.sunny.service.NotificationService notificationService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();

        long totalProducts = productRepository.count();
        long totalOrders = orderRepository.count();
        long totalUsers = userRepository.count();
        
        // Count users by role
        long totalCustomers = userRepository.findAll().stream()
                .filter(user -> user.getRole() == User.Role.CUSTOMER)
                .count();
        long totalStaff = userRepository.findAll().stream()
                .filter(user -> user.getRole() == User.Role.STAFF)
                .count();

        // Simple revenue calculation
        Double revenue = orderRepository.findAll().stream()
                .map(order -> order.getTotalAmount().doubleValue())
                .reduce(0.0, Double::sum);

        stats.put("totalProducts", totalProducts);
        stats.put("totalOrders", totalOrders);
        stats.put("totalUsers", totalUsers);
        stats.put("totalCustomers", totalCustomers);
        stats.put("totalStaff", totalStaff);
        stats.put("totalRevenue", revenue);

        return ResponseEntity.ok(stats);
    }

    @GetMapping("/dashboard/revenue-chart")
    public ResponseEntity<Map<String, Object>> getRevenueChartData() {
        Map<String, Object> data = new HashMap<>();

        String[] months = { "Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8",
                "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12" };
        Double[] revenueData = { 12000000.0, 19000000.0, 15000000.0, 25000000.0, 22000000.0, 30000000.0, 35000000.0,
                28000000.0, 42000000.0, 38000000.0, 50000000.0, 65000000.0 };

        data.put("labels", months);
        data.put("data", revenueData);

        return ResponseEntity.ok(data);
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
            "/staff/profile"
        );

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

        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));

        Product product = new Product();
        product.setName(request.name());
        product.setSku(request.sku());
        product.setSlug(generateSlug(request.name()));
        product.setPrice(request.price());
        product.setSalePrice(request.salePrice());
        product.setStockQuantity(request.stockQuantity() != null ? request.stockQuantity() : 0);
        product.setCategory(category);
        product.setDescription(request.description());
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
            "/staff/products"
        );
        
        notificationService.createNotificationForRole(
            User.Role.ADMIN,
            "Sản phẩm mới",
            "Sản phẩm '" + product.getName() + "' vừa được thêm vào hệ thống.",
            "PRODUCT_NEW",
            "/admin/products"
        );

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
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new RuntimeException("Danh mục không tồn tại"));
            product.setCategory(category);
        }
        if (request.description() != null)
            product.setDescription(request.description());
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
                        v.getStockQuantity()))
                .collect(Collectors.toList());

        List<ProductImageDTO> imageDTOs = product.getImages().stream()
                .sorted(java.util.Comparator.comparing(ProductImage::getSortOrder, java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder())))
                .map(img -> new ProductImageDTO(
                        img.getId(),
                        img.getImageUrl(),
                        img.getIsPrimary(),
                        img.getSortOrder()
                ))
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
                product.getDescription(),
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

        for (ProductVariantDTO dto : variantDTOs) {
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

            variant.setSku(dto.sku());
            variant.setName(dto.name());
            variant.setSize(dto.size());
            variant.setColor(dto.color());
            variant.setPrice(dto.price());
            variant.setSalePrice(dto.salePrice());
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
                    throw new RuntimeException("Không thể xóa biến thể " + (v.getName() != null ? v.getName() : v.getSku())
                            + " vì đã có dữ liệu đơn hàng liên kết. Hãy vô hiệu hóa thay vì xóa.");
                }
            }
            product.getVariants().removeAll(variantsToRemove);
        }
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
                user.getUpdatedAt()
        );
    }
}
