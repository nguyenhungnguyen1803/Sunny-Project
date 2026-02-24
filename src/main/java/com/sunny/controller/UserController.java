package com.sunny.controller;

import com.sunny.dto.*;
import com.sunny.entity.Address;
import com.sunny.entity.Order;
import com.sunny.entity.OrderItem;
import com.sunny.entity.User;
import com.sunny.repository.AddressRepository;
import com.sunny.repository.OrderRepository;
import com.sunny.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final AddressRepository addressRepository;
    private final PasswordEncoder passwordEncoder;

    // ==================== PROFILE ====================

    @GetMapping("/profile")
    public ResponseEntity<AuthResponse> getProfile() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(401).body(AuthResponse.error("Chưa đăng nhập!"));
        }

        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(404).body(AuthResponse.error("Không tìm thấy người dùng!"));
        }

        return ResponseEntity.ok(AuthResponse.success("Lấy thông tin thành công!", user));
    }

    @PutMapping("/profile")
    public ResponseEntity<AuthResponse> updateProfile(@RequestBody UpdateProfileRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getPrincipal())) {
            return ResponseEntity.status(401).body(AuthResponse.error("Chưa đăng nhập!"));
        }

        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(404).body(AuthResponse.error("Không tìm thấy người dùng!"));
        }

        // Update firstName and lastName
        if (request.getFirstName() != null && !request.getFirstName().trim().isEmpty()) {
            user.setFirstName(request.getFirstName().trim());
        }
        
        if (request.getLastName() != null && !request.getLastName().trim().isEmpty()) {
            user.setLastName(request.getLastName().trim());
        }

        // Fallback: Parse fullName into firstName and lastName if individual fields not provided
        if ((request.getFirstName() == null || request.getFirstName().trim().isEmpty()) &&
            (request.getLastName() == null || request.getLastName().trim().isEmpty()) &&
            request.getFullName() != null && !request.getFullName().trim().isEmpty()) {
            String[] nameParts = request.getFullName().trim().split("\\s+", 2);
            user.setFirstName(nameParts[0]);
            if (nameParts.length > 1) {
                user.setLastName(nameParts[1]);
            } else {
                user.setLastName("");
            }
        }
        
        // Update phone
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim().isEmpty() ? null : request.getPhone().trim());
        }
        
        // Update avatar URL
        if (request.getAvatarUrl() != null) {
            user.setAvatarUrl(request.getAvatarUrl().trim().isEmpty() ? null : request.getAvatarUrl().trim());
        }

        // Update email with validation
        if (request.getEmail() != null && !request.getEmail().trim().isEmpty()) {
            String newEmail = request.getEmail().trim().toLowerCase();
            
            // Check if email is different from current
            if (!newEmail.equals(user.getEmail())) {
                // Prevent Google OAuth users from changing email
                if (user.getProvider() == User.AuthProvider.GOOGLE) {
                    return ResponseEntity.badRequest()
                        .body(AuthResponse.error("Tài khoản Google không thể thay đổi email!"));
                }
                
                // Check if email already exists
                if (userRepository.findByEmail(newEmail).isPresent()) {
                    return ResponseEntity.badRequest()
                        .body(AuthResponse.error("Email đã được sử dụng bởi tài khoản khác!"));
                }
                user.setEmail(newEmail);
            }
        }

        // Update phone
        if (request.getPhone() != null) {
            user.setPhone(request.getPhone().trim().isEmpty() ? null : request.getPhone().trim());
        }

        // Update avatar (support both base64 and URL)
        if (request.getAvatarUrl() != null && !request.getAvatarUrl().trim().isEmpty()) {
            user.setAvatarUrl(request.getAvatarUrl().trim());
        }

        userRepository.save(user);

        return ResponseEntity.ok(AuthResponse.success("Cập nhật thành công!", user));
    }

    // ==================== ORDERS ====================

    @GetMapping("/orders")
    public ResponseEntity<Map<String, Object>> getOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status) {

        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        Pageable pageable = PageRequest.of(page, size);
        Page<Order> orderPage;

        // IMPORTANT: Check user role
        // STAFF/ADMIN can see ALL orders
        // CUSTOMER can only see their own orders
        boolean isStaffOrAdmin = user.getRole() == User.Role.STAFF || user.getRole() == User.Role.ADMIN;

        if (status != null && !status.trim().isEmpty() && !"ALL".equalsIgnoreCase(status)) {
            try {
                Order.Status orderStatus = Order.Status.valueOf(status.toUpperCase());
                
                if (isStaffOrAdmin) {
                    // STAFF/ADMIN: Get all orders with this status
                    orderPage = orderRepository.findByStatus(orderStatus, pageable);
                } else {
                    // CUSTOMER: Get only their orders with this status
                    orderPage = orderRepository.findByUserIdAndStatus(user.getId(), orderStatus, pageable);
                }
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Trạng thái đơn hàng không hợp lệ!"));
            }
        } else {
            if (isStaffOrAdmin) {
                // STAFF/ADMIN: Get ALL orders
                orderPage = orderRepository.findAllByOrderByCreatedAtDesc(pageable);
            } else {
                // CUSTOMER: Get only their orders
                orderPage = orderRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
            }
        }

        List<OrderDTO> orders = orderPage.getContent().stream()
                .map(this::convertToOrderDTO)
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("orders", orders);
        response.put("currentPage", orderPage.getNumber());
        response.put("totalPages", orderPage.getTotalPages());
        response.put("totalItems", orderPage.getTotalElements());

        return ResponseEntity.ok(response);
    }

    @GetMapping("/orders/{id}")
    public ResponseEntity<Map<String, Object>> getOrderDetail(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        Order order = orderRepository.findById(id).orElse(null);

        if (order == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy đơn hàng!"));
        }

        // Security check:
        // STAFF/ADMIN can view ANY order
        // CUSTOMER can only view their own orders
        boolean isStaffOrAdmin = user.getRole() == User.Role.STAFF || user.getRole() == User.Role.ADMIN;
        
        if (!isStaffOrAdmin && !order.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403)
                    .body(Map.of("success", false, "message", "Bạn không có quyền xem đơn hàng này!"));
        }

        OrderDetailDTO orderDetail = convertToOrderDetailDTO(order);

        return ResponseEntity.ok(Map.of("success", true, "order", orderDetail));
    }

    // ==================== ADDRESSES ====================

    @GetMapping("/addresses")
    public ResponseEntity<Map<String, Object>> getAddresses() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        List<AddressDTO> addresses = addressRepository.findByUserId(user.getId()).stream()
                .map(this::convertToAddressDTO)
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of("success", true, "addresses", addresses));
    }

    @PostMapping("/addresses")
    @Transactional
    public ResponseEntity<Map<String, Object>> createAddress(@RequestBody AddressDTO addressDTO) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        // Validation
        if (addressDTO.getRecipientName() == null || addressDTO.getRecipientName().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Tên người nhận không được để trống!"));
        }
        if (addressDTO.getPhone() == null || addressDTO.getPhone().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Số điện thoại không được để trống!"));
        }
        if (addressDTO.getAddressLine1() == null || addressDTO.getAddressLine1().trim().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Địa chỉ không được để trống!"));
        }

        Address address = new Address();
        address.setUser(user);
        address.setLabel(addressDTO.getLabel());
        address.setRecipientName(addressDTO.getRecipientName());
        address.setPhone(addressDTO.getPhone());
        address.setAddressLine1(addressDTO.getAddressLine1());
        address.setAddressLine2(addressDTO.getAddressLine2());
        address.setCity(addressDTO.getCity());
        address.setState(addressDTO.getState());
        address.setCountry(addressDTO.getCountry() != null ? addressDTO.getCountry() : "Vietnam");
        address.setPostalCode(addressDTO.getPostalCode());

        // If this is set as default, unset all other defaults
        if (Boolean.TRUE.equals(addressDTO.getIsDefault())) {
            addressRepository.findByUserId(user.getId()).forEach(addr -> {
                addr.setIsDefault(false);
                addressRepository.save(addr);
            });
            address.setIsDefault(true);
        } else {
            // If this is the first address, make it default
            List<Address> existingAddresses = addressRepository.findByUserId(user.getId());
            address.setIsDefault(existingAddresses.isEmpty());
        }

        address = addressRepository.save(address);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Thêm địa chỉ thành công!",
                "address", convertToAddressDTO(address)));
    }

    @PutMapping("/addresses/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> updateAddress(@PathVariable Long id,
            @RequestBody AddressDTO addressDTO) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        Address address = addressRepository.findById(id).orElse(null);

        if (address == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy địa chỉ!"));
        }

        // Security check
        if (!address.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403)
                    .body(Map.of("success", false, "message", "Bạn không có quyền sửa địa chỉ này!"));
        }

        // Update fields
        address.setLabel(addressDTO.getLabel());
        address.setRecipientName(addressDTO.getRecipientName());
        address.setPhone(addressDTO.getPhone());
        address.setAddressLine1(addressDTO.getAddressLine1());
        address.setAddressLine2(addressDTO.getAddressLine2());
        address.setCity(addressDTO.getCity());
        address.setState(addressDTO.getState());
        address.setCountry(addressDTO.getCountry());
        address.setPostalCode(addressDTO.getPostalCode());

        // Handle default flag
        if (Boolean.TRUE.equals(addressDTO.getIsDefault()) && !address.getIsDefault()) {
            addressRepository.findByUserId(user.getId()).forEach(addr -> {
                addr.setIsDefault(false);
                addressRepository.save(addr);
            });
            address.setIsDefault(true);
        }

        address = addressRepository.save(address);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Cập nhật địa chỉ thành công!",
                "address", convertToAddressDTO(address)));
    }

    @DeleteMapping("/addresses/{id}")
    @Transactional
    public ResponseEntity<Map<String, Object>> deleteAddress(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        Address address = addressRepository.findById(id).orElse(null);

        if (address == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy địa chỉ!"));
        }

        if (!address.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403)
                    .body(Map.of("success", false, "message", "Bạn không có quyền xóa địa chỉ này!"));
        }

        boolean wasDefault = address.getIsDefault();
        addressRepository.delete(address);

        // If deleted address was default, set another one as default
        if (wasDefault) {
            List<Address> remainingAddresses = addressRepository.findByUserId(user.getId());
            if (!remainingAddresses.isEmpty()) {
                Address newDefault = remainingAddresses.get(0);
                newDefault.setIsDefault(true);
                addressRepository.save(newDefault);
            }
        }

        return ResponseEntity.ok(Map.of("success", true, "message", "Xóa địa chỉ thành công!"));
    }

    @PutMapping("/addresses/{id}/set-default")
    @Transactional
    public ResponseEntity<Map<String, Object>> setDefaultAddress(@PathVariable Long id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        Address address = addressRepository.findById(id).orElse(null);

        if (address == null) {
            return ResponseEntity.status(404).body(Map.of("success", false, "message", "Không tìm thấy địa chỉ!"));
        }

        if (!address.getUser().getId().equals(user.getId())) {
            return ResponseEntity.status(403)
                    .body(Map.of("success", false, "message", "Bạn không có quyền thao tác địa chỉ này!"));
        }

        // Unset all defaults
        addressRepository.findByUserId(user.getId()).forEach(addr -> {
            addr.setIsDefault(false);
            addressRepository.save(addr);
        });

        // Set this one as default
        address.setIsDefault(true);
        address = addressRepository.save(address);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Đã đặt làm địa chỉ mặc định!",
                "address", convertToAddressDTO(address)));
    }

    // ==================== PASSWORD ====================

    @PostMapping("/change-password")
    public ResponseEntity<Map<String, Object>> changePassword(@RequestBody ChangePasswordRequest request) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = findCurrentUser(auth);

        if (user == null) {
            return ResponseEntity.status(401).body(Map.of("success", false, "message", "Chưa đăng nhập!"));
        }

        // Validation
        if (request.getCurrentPassword() == null || request.getCurrentPassword().isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Vui lòng nhập mật khẩu hiện tại!"));
        }

        if (request.getNewPassword() == null || request.getNewPassword().length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Mật khẩu mới phải có ít nhất 6 ký tự!"));
        }

        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Xác nhận mật khẩu không khớp!"));
        }

        // Check if user has password (OAuth users might not)
        if (user.getPassword() == null || user.getPassword().isEmpty()) {
            return ResponseEntity.badRequest().body(
                    Map.of("success", false, "message", "Tài khoản đăng nhập qua Google không thể đổi mật khẩu!"));
        }

        // Verify current password
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            return ResponseEntity.badRequest()
                    .body(Map.of("success", false, "message", "Mật khẩu hiện tại không đúng!"));
        }

        // Update password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        return ResponseEntity.ok(Map.of("success", true, "message", "Đổi mật khẩu thành công!"));
    }

    // ==================== HELPER METHODS ====================

    private User findCurrentUser(Authentication auth) {
        User user = null;

        if (auth.getPrincipal() instanceof org.springframework.security.oauth2.core.user.OAuth2User) {
            org.springframework.security.oauth2.core.user.OAuth2User oAuth2User = (org.springframework.security.oauth2.core.user.OAuth2User) auth
                    .getPrincipal();
            String email = oAuth2User.getAttribute("email");
            if (email != null) {
                user = userRepository.findByEmail(email).orElse(null);
            }
        }

        if (user == null) {
            String identifier = auth.getName();
            user = userRepository.findByUsername(identifier)
                    .or(() -> userRepository.findByGoogleId(identifier))
                    .or(() -> userRepository.findByEmail(identifier))
                    .orElse(null);
        }

        return user;
    }

    private OrderDTO convertToOrderDTO(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus().name());
        dto.setPaymentStatus(order.getPaymentStatus().name());
        dto.setPaymentMethod(order.getPaymentMethod().name());
        dto.setShippingName(order.getShippingName());
        dto.setShippingPhone(order.getShippingPhone());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());
        dto.setItemCount(order.getItems() != null ? order.getItems().size() : 0);
        return dto;
    }

    private OrderDetailDTO convertToOrderDetailDTO(Order order) {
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
        dto.setCreatedAt(order.getCreatedAt());

        List<OrderItemDTO> items = order.getItems().stream()
                .map(this::convertToOrderItemDTO)
                .collect(Collectors.toList());
        dto.setItems(items);

        return dto;
    }

    private OrderItemDTO convertToOrderItemDTO(OrderItem item) {
        OrderItemDTO dto = new OrderItemDTO();
        dto.setId(item.getId());
        if (item.getProduct() != null) {
            dto.setProductId(item.getProduct().getId());
            
            // Lấy ảnh của sản phẩm
            if (item.getProduct().getImages() != null && !item.getProduct().getImages().isEmpty()) {
                // Thử lấy ảnh chính (primary)
                item.getProduct().getImages().stream()
                        .filter(img -> Boolean.TRUE.equals(img.getIsPrimary()))
                        .findFirst()
                        .ifPresentOrElse(
                            img -> dto.setImageUrl(img.getImageUrl()),
                            () -> dto.setImageUrl(item.getProduct().getImages().iterator().next().getImageUrl()) // Fallback lấy ảnh đầu tiên
                        );
            }
        }
        dto.setProductName(item.getProductName());
        dto.setProductSku(item.getProductSku());
        dto.setSize(item.getSize());
        dto.setColor(item.getColor());
        dto.setQuantity(item.getQuantity());
        dto.setPrice(item.getPrice());
        dto.setTotalPrice(item.getTotalPrice());
        return dto;
    }

    private AddressDTO convertToAddressDTO(Address address) {
        AddressDTO dto = new AddressDTO();
        dto.setId(address.getId());
        dto.setLabel(address.getLabel());
        dto.setRecipientName(address.getRecipientName());
        dto.setPhone(address.getPhone());
        dto.setAddressLine1(address.getAddressLine1());
        dto.setAddressLine2(address.getAddressLine2());
        dto.setCity(address.getCity());
        dto.setState(address.getState());
        dto.setCountry(address.getCountry());
        dto.setPostalCode(address.getPostalCode());
        dto.setIsDefault(address.getIsDefault());
        return dto;
    }
}
