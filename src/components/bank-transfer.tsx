import Image from "next/image";
import { formatVnd } from "@/lib/format";
import { getPaymentConfig, vietQrUrl } from "@/services/config";

/** Bank transfer instructions + VietQR (Sunny: /orders/vnpay-qr-info). */
export async function BankTransfer({ orderNumber, amount }: { orderNumber: string; amount: number }) {
  const cfg = await getPaymentConfig();
  const qr = vietQrUrl(cfg, amount, orderNumber);
  return (
    <div className="flex flex-col items-center gap-4 rounded-md bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-start">
      {qr && (
        <Image src={qr} alt={`Mã QR chuyển khoản đơn ${orderNumber}`} width={200} height={240} unoptimized className="rounded bg-white" />
      )}
      <div className="flex flex-col gap-1">
        <p className="font-semibold">Chuyển khoản để hoàn tất đơn hàng</p>
        <p>Số tiền: <strong>{formatVnd(amount)}</strong></p>
        <p>Nội dung: <strong className="font-mono">{orderNumber}</strong></p>
        {cfg.accountNo ? (
          <p>
            {cfg.bankId} · <span className="font-mono">{cfg.accountNo}</span>
            {cfg.accountName && <> · {cfg.accountName}</>}
          </p>
        ) : (
          <p>Shop sẽ liên hệ gửi thông tin tài khoản.</p>
        )}
        <p className="text-xs opacity-80">Quét mã bằng app ngân hàng. Shop xác nhận khi nhận được tiền.</p>
      </div>
    </div>
  );
}
