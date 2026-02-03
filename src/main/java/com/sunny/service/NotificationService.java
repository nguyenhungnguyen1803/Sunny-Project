package com.sunny.service;

import com.sunny.entity.Notification;
import com.sunny.entity.User;
import java.util.List;

public interface NotificationService {
    void createNotification(User user, String title, String message, String type, String targetUrl);
    void createNotificationForAdmins(String title, String message, String type, String targetUrl);
    void createNotificationForStaff(String title, String message, String type, String targetUrl);
    void createNotificationForRole(User.Role role, String title, String message, String type, String targetUrl);
    void checkAndCreateAbandonedCartNotification(User user);
    List<Notification> getNotificationsForUser(User user);
    void markAsRead(Long notificationId);
    void markAllAsRead(User user);
    long countUnread(User user);
}
