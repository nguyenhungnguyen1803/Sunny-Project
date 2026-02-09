package com.sunny.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * Service for sending emails
 * Supports both plain text and HTML emails
 */
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    /**
     * Send OTP code to user's email
     * 
     * @param to  recipient email address
     * @param otp 6-digit OTP code
     */
    public void sendOtp(String to, String otp) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Mã xác thực OTP - Sunny E-Commerce");
            
            String htmlContent = buildOtpHtml(otp);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send OTP email", e);
        }
    }

    /**
     * Send order confirmation email when order is created
     */
    public void sendOrderConfirmation(String to, String customerName, String orderNumber, 
                                     String totalAmount, String shippingAddress) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Đơn hàng #" + orderNumber + " đã được đặt thành công - Sunny E-Commerce");
            
            String htmlContent = buildOrderConfirmationHtml(customerName, orderNumber, totalAmount, shippingAddress);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send order confirmation email", e);
        }
    }

    /**
     * Send order status update email
     */
    public void sendOrderStatusUpdate(String to, String customerName, String orderNumber, 
                                     String statusLabel, String statusMessage) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Đơn hàng #" + orderNumber + " - " + statusLabel + " - Sunny E-Commerce");
            
            String htmlContent = buildStatusUpdateHtml(customerName, orderNumber, statusLabel, statusMessage);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send status update email", e);
        }
    }

    /**
     * Send welcome email to new user
     * 
     * @param to           recipient email address
     * @param customerName name of the new user
     */
    public void sendWelcomeEmail(String to, String customerName) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Chào mừng bạn đến với Sunny E-Commerce! 🎉");
            
            String htmlContent = buildWelcomeHtml(customerName);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send welcome email", e);
        }
    }

    /**
     * Send order cancellation email
     */
    public void sendOrderCancellation(String to, String customerName, String orderNumber, 
                                     String cancelReason) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject("Đơn hàng #" + orderNumber + " đã bị hủy - Sunny E-Commerce");
            
            String htmlContent = buildCancellationHtml(customerName, orderNumber, cancelReason);
            helper.setText(htmlContent, true);
            
            mailSender.send(message);
        } catch (MessagingException e) {
            throw new RuntimeException("Failed to send cancellation email", e);
        }
    }

    // ==================== HTML Template Builders ====================

    private String buildOtpHtml(String otp) {
        return "<!DOCTYPE html>" +
            "<html><head><meta charset='UTF-8'></head>" +
            "<body style='margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f5f5f5;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background-color:#f5f5f5;padding:20px;'>" +
            "<tr><td align='center'>" +
            "<table width='600' cellpadding='0' cellspacing='0' style='background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);'>" +
            "<tr><td style='background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;'>" +
            "<h1 style='color:#ffffff;margin:0;font-size:28px;'>🔐 Mã xác thực OTP</h1></td></tr>" +
            "<tr><td style='padding:40px 30px;text-align:center;'>" +
            "<p style='font-size:16px;color:#666;margin:0 0 20px;'>Mã OTP của bạn là:</p>" +
            "<div style='background-color:#f0f0f0;padding:20px;border-radius:8px;margin:20px 0;'>" +
            "<span style='font-size:32px;font-weight:bold;color:#667eea;letter-spacing:8px;'>" + otp + "</span></div>" +
            "<p style='font-size:14px;color:#999;margin:20px 0 0;'>Mã này có hiệu lực trong 5 phút</p></td></tr>" +
            "<tr><td style='background-color:#f9f9f9;padding:20px;text-align:center;border-top:1px solid #e0e0e0;'>" +
            "<p style='font-size:12px;color:#999;margin:0;'>Nếu bạn không yêu cầu mã này, vui lòng bỏ qua email</p></td></tr>" +
            "</table></td></tr></table></body></html>";
    }

    private String buildOrderConfirmationHtml(String customerName, String orderNumber, String totalAmount, String shippingAddress) {
        return "<!DOCTYPE html>" +
            "<html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1.0'></head>" +
            "<body style='margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f5f5f5;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background-color:#f5f5f5;padding:20px;'>" +
            "<tr><td align='center'>" +
            "<table width='600' cellpadding='0' cellspacing='0' style='background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);'>" +
            
            "<!-- Header -->" +
            "<tr><td style='background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;'>" +
            "<h1 style='color:#ffffff;margin:0;font-size:28px;'>🎉 Đặt hàng thành công!</h1></td></tr>" +
            
            "<!-- Content -->" +
            "<tr><td style='padding:40px 30px;'>" +
            "<p style='font-size:16px;color:#333;margin:0 0 10px;'>Xin chào <strong>" + customerName + "</strong>,</p>" +
            "<p style='font-size:16px;color:#666;margin:0 0 30px;'>Cảm ơn bạn đã đặt hàng tại Sunny E-Commerce!</p>" +
            
            "<!-- Status Badge -->" +
            "<div style='text-align:center;margin:30px 0;'>" +
            "<span style='display:inline-block;background-color:#FF9800;color:white;padding:12px 24px;border-radius:25px;font-weight:bold;font-size:14px;'>" +
            "⏳ Chờ xác nhận</span></div>" +
            
            "<!-- Order Details -->" +
            "<table width='100%' cellpadding='12' style='border:1px solid #e0e0e0;border-radius:8px;margin:20px 0;'>" +
            "<tr style='background-color:#f9f9f9;'>" +
            "<td colspan='2' style='font-weight:bold;font-size:18px;color:#333;border-bottom:2px solid #667eea;'>Thông tin đơn hàng</td></tr>" +
            "<tr><td style='color:#666;width:40%;'>Mã đơn hàng:</td>" +
            "<td style='color:#333;font-weight:bold;'>#" + orderNumber + "</td></tr>" +
            "<tr style='background-color:#f9f9f9;'><td style='color:#666;'>Tổng tiền:</td>" +
            "<td style='color:#667eea;font-weight:bold;font-size:18px;'>" + totalAmount + " VNĐ</td></tr>" +
            "<tr><td style='color:#666;'>Địa chỉ giao hàng:</td>" +
            "<td style='color:#333;'>" + shippingAddress + "</td></tr></table>" +
            
            "<p style='font-size:14px;color:#666;margin:30px 0 0;'>Đơn hàng của bạn đang chờ xác nhận. Chúng tôi sẽ thông báo cho bạn khi đơn hàng được xử lý.</p>" +
            "</td></tr>" +
            
            "<!-- Footer -->" +
            "<tr><td style='background-color:#f9f9f9;padding:20px 30px;text-align:center;border-top:1px solid #e0e0e0;'>" +
            "<p style='font-size:14px;color:#666;margin:0 0 10px;'>Trân trọng,<br><strong>Sunny E-Commerce Team</strong></p>" +
            "<p style='font-size:12px;color:#999;margin:0;'>Nếu bạn có thắc mắc, vui lòng liên hệ với chúng tôi</p></td></tr>" +
            
            "</table></td></tr></table></body></html>";
    }

    private String buildStatusUpdateHtml(String customerName, String orderNumber, String statusLabel, String statusMessage) {
        String[] statusInfo = getStatusInfo(statusLabel);
        String statusColor = statusInfo[0];
        String statusIcon = statusInfo[1];
        
        return "<!DOCTYPE html>" +
            "<html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1.0'></head>" +
            "<body style='margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f5f5f5;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background-color:#f5f5f5;padding:20px;'>" +
            "<tr><td align='center'>" +
            "<table width='600' cellpadding='0' cellspacing='0' style='background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);'>" +
            
            "<!-- Header -->" +
            "<tr><td style='background:linear-gradient(135deg,#667eea 0%,#764ba2 100%);padding:30px;text-align:center;'>" +
            "<h1 style='color:#ffffff;margin:0;font-size:28px;'>📦 Cập nhật đơn hàng</h1></td></tr>" +
            
            "<!-- Content -->" +
            "<tr><td style='padding:40px 30px;'>" +
            "<p style='font-size:16px;color:#333;margin:0 0 10px;'>Xin chào <strong>" + customerName + "</strong>,</p>" +
            "<p style='font-size:16px;color:#666;margin:0 0 30px;'>Đơn hàng <strong>#" + orderNumber + "</strong> của bạn đã được cập nhật:</p>" +
            
            "<!-- Status Badge -->" +
            "<div style='text-align:center;margin:30px 0;'>" +
            "<span style='display:inline-block;background-color:" + statusColor + ";color:white;padding:12px 24px;border-radius:25px;font-weight:bold;font-size:14px;'>" +
            statusIcon + " " + statusLabel + "</span></div>" +
            
            "<!-- Status Message -->" +
            "<div style='background-color:#f9f9f9;padding:20px;border-left:4px solid " + statusColor + ";border-radius:4px;margin:20px 0;'>" +
            "<p style='font-size:15px;color:#333;margin:0;'>" + statusMessage + "</p></div>" +
            
            "<p style='font-size:14px;color:#666;margin:30px 0 0;'>Bạn có thể theo dõi đơn hàng của mình tại trang \"Đơn hàng của tôi\".</p>" +
            "</td></tr>" +
            
            "<!-- Footer -->" +
            "<tr><td style='background-color:#f9f9f9;padding:20px 30px;text-align:center;border-top:1px solid #e0e0e0;'>" +
            "<p style='font-size:14px;color:#666;margin:0 0 10px;'>Trân trọng,<br><strong>Sunny E-Commerce Team</strong></p>" +
            "<p style='font-size:12px;color:#999;margin:0;'>Nếu bạn có thắc mắc, vui lòng liên hệ với chúng tôi</p></td></tr>" +
            
            "</table></td></tr></table></body></html>";
    }

    private String buildCancellationHtml(String customerName, String orderNumber, String cancelReason) {
        String reason = (cancelReason != null && !cancelReason.isEmpty()) ? cancelReason : "Không có lý do cụ thể";
        
        return "<!DOCTYPE html>" +
            "<html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1.0'></head>" +
            "<body style='margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f5f5f5;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background-color:#f5f5f5;padding:20px;'>" +
            "<tr><td align='center'>" +
            "<table width='600' cellpadding='0' cellspacing='0' style='background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);'>" +
            
            "<!-- Header -->" +
            "<tr><td style='background:linear-gradient(135deg,#F44336 0%,#E91E63 100%);padding:30px;text-align:center;'>" +
            "<h1 style='color:#ffffff;margin:0;font-size:28px;'>❌ Đơn hàng đã hủy</h1></td></tr>" +
            
            "<!-- Content -->" +
            "<tr><td style='padding:40px 30px;'>" +
            "<p style='font-size:16px;color:#333;margin:0 0 10px;'>Xin chào <strong>" + customerName + "</strong>,</p>" +
            "<p style='font-size:16px;color:#666;margin:0 0 30px;'>Đơn hàng <strong>#" + orderNumber + "</strong> của bạn đã bị hủy.</p>" +
            
            "<!-- Cancellation Reason -->" +
            "<div style='background-color:#ffebee;padding:20px;border-left:4px solid #F44336;border-radius:4px;margin:20px 0;'>" +
            "<p style='font-size:14px;color:#666;margin:0 0 5px;'><strong>Lý do hủy:</strong></p>" +
            "<p style='font-size:15px;color:#333;margin:0;'>" + reason + "</p></div>" +
            
            "<p style='font-size:14px;color:#666;margin:30px 0 0;'>Nếu bạn có bất kỳ thắc mắc nào về việc hủy đơn hàng, vui lòng liên hệ với chúng tôi.</p>" +
            "<p style='font-size:14px;color:#666;margin:10px 0 0;'>Chúng tôi rất mong được phục vụ bạn trong những lần mua hàng tiếp theo!</p>" +
            "</td></tr>" +
            
            "<!-- Footer -->" +
            "<tr><td style='background-color:#f9f9f9;padding:20px 30px;text-align:center;border-top:1px solid #e0e0e0;'>" +
            "<p style='font-size:14px;color:#666;margin:0 0 10px;'>Trân trọng,<br><strong>Sunny E-Commerce Team</strong></p>" +
            "<p style='font-size:12px;color:#999;margin:0;'>Cảm ơn bạn đã tin tưởng Sunny E-Commerce</p></td></tr>" +
            
            "</table></td></tr></table></body></html>";
    }

    private String buildWelcomeHtml(String customerName) {
        String name = (customerName != null && !customerName.isEmpty()) ? customerName : "Bạn";
        
        return "<!DOCTYPE html>" +
            "<html><head><meta charset='UTF-8'><meta name='viewport' content='width=device-width,initial-scale=1.0'></head>" +
            "<body style='margin:0;padding:0;font-family:Arial,sans-serif;background-color:#f5f5f5;'>" +
            "<table width='100%' cellpadding='0' cellspacing='0' style='background-color:#f5f5f5;padding:20px;'>" +
            "<tr><td align='center'>" +
            "<table width='600' cellpadding='0' cellspacing='0' style='background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 15px rgba(0,0,0,0.1);'>" +
            
            "<!-- Header -->" +
            "<tr><td style='background:linear-gradient(135deg,#1a1a1a 0%,#434343 100%);padding:40px;text-align:center;'>" +
            "<h1 style='color:#ffffff;margin:0;font-size:32px;font-weight:bold;letter-spacing:1px;text-transform:uppercase;'>SUNNY LUXURY</h1>" +
            "<p style='color:#cccccc;margin:10px 0 0;font-size:14px;letter-spacing:2px;'>E-COMMERCE FASHION</p></td></tr>" +
            
            "<!-- Content -->" +
            "<tr><td style='padding:40px 30px;'>" +
            "<h2 style='color:#333;margin:0 0 20px;font-size:24px;text-align:center;'>Chào mừng bạn gia nhập gia đình Sunny! 🎉</h2>" +
            "<p style='font-size:16px;color:#333;margin:0 0 10px;'>Xin chào <strong>" + name + "</strong>,</p>" +
            "<p style='font-size:16px;color:#555;line-height:1.6;margin:0 0 25px;'>Chúc mừng bạn đã đăng ký tài khoản thành công tại <strong>Sunny E-Commerce</strong>. Chúng tôi rất vui mừng được cùng bạn bắt đầu hành trình trải nghiệm mua sắm thời trang phong cách và sang trọng.</p>" +
            
            "<!-- Introduction -->" +
            "<div style='background-color:#f9f9f9;padding:25px;border-radius:8px;margin:25px 0;border-left:4px solid #1a1a1a;'>" +
            "<h3 style='margin:0 0 10px;font-size:18px;color:#1a1a1a;'>Tại Sunny, bạn sẽ tìm thấy:</h3>" +
            "<ul style='margin:0;padding:0 0 0 20px;font-size:15px;color:#666;line-height:1.8;'>" +
            "<li>Bộ sưu tập thời trang Luxury mới nhất.</li>" +
            "<li>Hệ thống vận chuyển siêu tốc và tin cậy.</li>" +
            "<li>Dịch vụ chăm sóc khách hàng tận tâm 24/7.</li>" +
            "<li>Nhiều chương trình khuyến mãi đặc quyền dành cho thành viên.</li>" +
            "</ul></div>" +
            
            "<!-- CTA -->" +
            "<div style='text-align:center;margin:35px 0;'>" +
            "<a href='http://localhost:3000' style='display:inline-block;background-color:#1a1a1a;color:#ffffff;padding:15px 35px;border-radius:30px;text-decoration:none;font-weight:bold;font-size:16px;box-shadow:0 4px 10px rgba(0,0,0,0.2);'>KHÁM PHÁ NGAY</a>" +
            "</div>" +
            
            "<p style='font-size:14px;color:#888;text-align:center;'>Bắt đầu hành trình thời trang của bạn và làm mới tủ đồ ngay hôm nay!</p>" +
            "</td></tr>" +
            
            "<!-- Footer -->" +
            "<tr><td style='background-color:#f1f1f1;padding:30px;text-align:center;border-top:1px solid #e0e0e0;'>" +
            "<p style='font-size:14px;color:#666;margin:0 0 10px;'>Trân trọng,<br><strong>Sunny E-Commerce Team</strong></p>" +
            "<div style='margin:15px 0;'>" +
            "<span style='font-size:12px;color:#999;'>Hotline: 0368 913 982 | Email: contact@sunny.com</span><br>" +
            "<span style='font-size:12px;color:#999;'>Địa chỉ: QTSC 9 Building, Quận 12, TP. HCM</span>" +
            "</div>" +
            "<p style='font-size:11px;color:#bbb;margin:20px 0 0;'>© 2026 Sunny E-Commerce. All rights reserved.</p></td></tr>" +
            
            "</table></td></tr></table></body></html>";
    }

    /**
     * Get status color and icon based on status label
     * @return [color, icon]
     */
    private String[] getStatusInfo(String statusLabel) {
        switch (statusLabel) {
            case "Chờ xác nhận":
                return new String[]{"#FF9800", "⏳"};
            case "Chờ lấy hàng":
                return new String[]{"#2196F3", "📋"};
            case "Đang giao hàng":
                return new String[]{"#9C27B0", "🚚"};
            case "Đã hoàn thành":
                return new String[]{"#4CAF50", "✅"};
            case "Đã hủy":
                return new String[]{"#F44336", "❌"};
            case "Đã hoàn trả":
                return new String[]{"#757575", "↩️"};
            default:
                return new String[]{"#666666", "📦"};
        }
    }
}

