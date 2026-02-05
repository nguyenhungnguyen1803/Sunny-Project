package com.sunny.service.impl;

import com.sunny.entity.Notification;
import com.sunny.entity.User;
import com.sunny.entity.CartItem;
import com.sunny.repository.NotificationRepository;
import com.sunny.repository.UserRepository;
import com.sunny.repository.CartItemRepository;
import com.sunny.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final CartItemRepository cartItemRepository;

    @Override
    @Transactional
    public void createNotification(User user, String title, String message, String type, String targetUrl) {
        Notification notification = Notification.builder()
                .user(user)
                .title(title)
                .message(message)
                .type(type)
                .targetUrl(targetUrl)
                .read(false)
                .build();
        notificationRepository.save(notification);
    }

    @Override
    @Transactional
    public void createNotificationForAdmins(String title, String message, String type, String targetUrl) {
        createNotificationForRole(User.Role.ADMIN, title, message, type, targetUrl);
    }

    @Override
    @Transactional
    public void createNotificationForStaff(String title, String message, String type, String targetUrl) {
        createNotificationForRole(User.Role.STAFF, title, message, type, targetUrl);
    }

    @Override
    @Transactional
    public void createNotificationForRole(User.Role role, String title, String message, String type, String targetUrl) {
        List<User> users = userRepository.findByRole(role);
        for (User user : users) {
            createNotification(user, title, message, type, targetUrl);
        }
    }

    @Override
    @Transactional
    public void checkAndCreateAbandonedCartNotification(User user) {
        List<CartItem> items = cartItemRepository.findByUserId(user.getId());
        if (!items.isEmpty()) {
            // Check if there's already an unread CART_ABANDONED notification
            List<Notification> existing = notificationRepository.findByUserOrderByCreatedAtDesc(user);
            boolean alreadyNotified = existing.stream()
                    .anyMatch(n -> "CART_ABANDONED".equals(n.getType()) && !n.isRead());
            
            if (!alreadyNotified) {
                createNotification(
                    user,
                    "Giỏ hàng đang chờ bạn",
                    "Bạn vẫn còn " + items.size() + " sản phẩm trong giỏ hàng. Hãy hoàn tất đơn hàng ngay nhé!",
                    "CART_ABANDONED",
                    "/cart"
                );
            }
        }
    }

    @Override
    public List<Notification> getNotificationsForUser(User user) {
        return notificationRepository.findByUserOrderByCreatedAtDesc(user);
    }

    @Override
    @Transactional
    public void markAsRead(Long notificationId) {
        notificationRepository.findById(notificationId).ifPresent(n -> {
            n.setRead(true);
            notificationRepository.save(n);
        });
    }

    @Override
    @Transactional
    public void markAllAsRead(User user) {
        List<Notification> unread = notificationRepository.findByUserOrderByCreatedAtDesc(user);
        unread.stream().filter(n -> !n.isRead()).forEach(n -> n.setRead(true));
        notificationRepository.saveAll(unread);
    }

    @Override
    public long countUnread(User user) {
        return notificationRepository.countByUserAndReadFalse(user);
    }
}
