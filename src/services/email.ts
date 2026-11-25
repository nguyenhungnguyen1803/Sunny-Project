import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { formatVnd, ORDER_STATUS_LABEL, ORDER_STATUS_MESSAGE } from "@/lib/format";
import { getConfigValue } from "./config";

/**
 * Transactional email (Sunny: EmailService over Gmail SMTP).
 * Works with any SMTP provider. If SMTP_* is not configured, emails are logged
 * and skipped. Failures never break the business action (same as Sunny).
 * Call these from `after()` so the user does not wait for SMTP.
 */

let transporter: Transporter | null | undefined;

function getTransporter() {
  if (transporter !== undefined) return transporter;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  transporter =
    SMTP_HOST && SMTP_USER && SMTP_PASS
      ? nodemailer.createTransport({
          host: SMTP_HOST,
          port: Number(SMTP_PORT || 587),
          secure: Number(SMTP_PORT) === 465,
          auth: { user: SMTP_USER, pass: SMTP_PASS },
        })
      : null;
  return transporter;
}

function siteUrl(path = "") {
  return `${(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "")}${path}`;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

async function layout(title: string, body: string) {
  const store = await getConfigValue("store", "name", "Seame");
  return `<!doctype html><html lang="vi"><body style="margin:0;background:#f4f4f5;font-family:Arial,sans-serif;color:#18181b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:8px;overflow:hidden">
<tr><td style="background:#fb8c00;color:#fff;padding:16px 24px;font-size:20px;font-weight:bold">${esc(store)}</td></tr>
<tr><td style="padding:24px"><h2 style="margin:0 0 16px;font-size:18px">${esc(title)}</h2>${body}</td></tr>
<tr><td style="padding:16px 24px;font-size:12px;color:#71717a;border-top:1px solid #e4e4e7">Email tự động từ ${esc(store)}, vui lòng không trả lời.</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:24px 0 0"><a href="${href}" style="background:#fb8c00;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">${esc(label)}</a></p>`;

export async function sendMail(to: string, subject: string, html: string) {
  const t = getTransporter();
  if (!t) {
    console.info(`[email skipped: SMTP not configured] to=${to} subject="${subject}"`);
    return;
  }
  try {
    const store = await getConfigValue("store", "name", "Seame");
    await t.sendMail({ from: process.env.MAIL_FROM || `${store} <${process.env.SMTP_USER}>`, to, subject, html });
  } catch (err) {
    console.error(`[email failed] to=${to} subject="${subject}"`, err);
  }
}

type OrderInfo = { orderNumber: string; totalAmount: number; shippingAddressText: string; paymentMethod: string };

export async function sendOrderConfirmation(to: string, name: string, o: OrderInfo) {
  const body = `<p>Chào ${esc(name)},</p>
<p>Cảm ơn bạn đã đặt hàng. Đơn <strong>#${esc(o.orderNumber)}</strong> đã được ghi nhận.</p>
<p>Tổng thanh toán: <strong>${formatVnd(o.totalAmount)}</strong><br>Giao tới: ${esc(o.shippingAddressText)}</p>
${o.paymentMethod === "INTERNET_BANKING" ? `<p>Vui lòng chuyển khoản với nội dung <strong>${esc(o.orderNumber)}</strong> để shop xác nhận đơn.</p>` : ""}
${button(siteUrl(`/account/orders/${o.orderNumber}`), "Xem đơn hàng")}`;
  await sendMail(to, `Đơn hàng #${o.orderNumber} đã được đặt thành công`, await layout("Đặt hàng thành công", body));
}

export async function sendOrderStatusUpdate(to: string, name: string, orderNumber: string, status: keyof typeof ORDER_STATUS_LABEL) {
  const body = `<p>Chào ${esc(name)},</p>
<p>Đơn hàng <strong>#${esc(orderNumber)}</strong>: <strong>${ORDER_STATUS_LABEL[status]}</strong>.</p>
<p>${ORDER_STATUS_MESSAGE[status]}</p>
${button(siteUrl(`/account/orders/${orderNumber}`), "Xem đơn hàng")}`;
  await sendMail(to, `Đơn hàng #${orderNumber} - ${ORDER_STATUS_LABEL[status]}`, await layout("Cập nhật đơn hàng", body));
}

export async function sendOrderCancellation(to: string, name: string, orderNumber: string, reason: string | null) {
  const body = `<p>Chào ${esc(name)},</p>
<p>Đơn hàng <strong>#${esc(orderNumber)}</strong> đã được hủy.${reason ? `<br>Lý do: ${esc(reason)}` : ""}</p>
${button(siteUrl("/products"), "Tiếp tục mua sắm")}`;
  await sendMail(to, `Đơn hàng #${orderNumber} đã bị hủy`, await layout("Đơn hàng đã hủy", body));
}

export async function sendReturnUpdate(to: string, name: string, orderNumber: string, title: string, message: string) {
  const body = `<p>Chào ${esc(name)},</p><p>${esc(message)}</p>${button(siteUrl(`/account/orders/${orderNumber}`), "Xem đơn hàng")}`;
  await sendMail(to, `${title} - đơn #${orderNumber}`, await layout(title, body));
}

export async function sendBackInStock(to: string, productName: string, slug: string, variantLabel: string | null) {
  const body = `<p>Sản phẩm bạn quan tâm đã có hàng trở lại:</p>
<p><strong>${esc(productName)}</strong>${variantLabel ? ` (${esc(variantLabel)})` : ""}</p>
<p>Số lượng có hạn, đặt sớm bạn nhé!</p>${button(siteUrl(`/products/${slug}`), "Mua ngay")}`;
  await sendMail(to, `${productName} đã có hàng trở lại`, await layout("Có hàng trở lại", body));
}
