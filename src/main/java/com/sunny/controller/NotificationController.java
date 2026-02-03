package com.sunny.controller;

import com.sunny.entity.Notification;
import com.sunny.entity.User;
import com.sunny.service.NotificationService;
import com.sunny.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;
import lombok.Data;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationService notificationService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<?> getMyNotifications() {
        User user = authService.getCurrentUserEntity();
        if (user == null) return ResponseEntity.status(401).build();
        
        notificationService.checkAndCreateAbandonedCartNotification(user);
        
        List<Notification> notifications = notificationService.getNotificationsForUser(user);
        return ResponseEntity.ok(notifications.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList()));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Long> getUnreadCount() {
        User user = authService.getCurrentUserEntity();
        if (user == null) return ResponseEntity.ok(0L);
        return ResponseEntity.ok(notificationService.countUnread(user));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id) {
        notificationService.markAsRead(id);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead() {
        User user = authService.getCurrentUserEntity();
        if (user != null) {
            notificationService.markAllAsRead(user);
        }
        return ResponseEntity.ok().build();
    }

    private NotificationDTO mapToDTO(Notification n) {
        NotificationDTO dto = new NotificationDTO();
        dto.setId(n.getId());
        dto.setTitle(n.getTitle());
        dto.setMessage(n.getMessage());
        dto.setType(n.getType());
        dto.setRead(n.isRead());
        dto.setCreatedAt(n.getCreatedAt());
        dto.setTargetUrl(n.getTargetUrl());
        return dto;
    }

    @Data
    public static class NotificationDTO {
        private Long id;
        private String title;
        private String message;
        private String type;
        private boolean read;
        private java.time.LocalDateTime createdAt;
        private String targetUrl;
    }
}
