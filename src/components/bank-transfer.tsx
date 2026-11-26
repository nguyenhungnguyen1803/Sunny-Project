import Image from "next/image";
import { formatVnd } from "@/lib/format";
import { getPaymentConfig, vietQrUrl } from "@/services/config";

/** Bank transfer instructions + VietQR (SEAME_shop success page style). */
export async function BankTransfer({ orderNumber, amount }: { orderNumber: string; amount: number }) {
  const cfg = await getPaymentConfig();
  const qr = vietQrUrl(cfg, amount, orderNumber);
  return (
    <div className="space-y-3 border border-line p-6 text-center">
      <p>Quét mã để chuyển khoản {formatVnd(amount)}</p>
      {qr ? (
        <Image src={qr} alt={`Mã QR chuyển khoản đơn ${orderNumber}`} width={300} height={300} unoptimized className="mx-auto" />
      ) : (
        <p className="text-[13px] text-ink-soft">Shop sẽ nhắn thông tin tài khoản cho bạn.</p>
      )}
      <dl className="space-y-1 text-left text-sm">
        {cfg.accountName && (
          <div className="flex justify-between gap-4"><dt className="text-ink-soft">Chủ tài khoản</dt><dd>{cfg.accountName}</dd></div>
        )}
        {cfg.accountNo && (
          <div className="flex justify-between gap-4"><dt className="text-ink-soft">Số tài khoản</dt><dd>{cfg.accountNo} ({cfg.bankId})</dd></div>
        )}
        <div className="flex justify-between gap-4"><dt className="text-ink-soft">Nội dung</dt><dd className="tracking-[0.06em]">{orderNumber}</dd></div>
      </dl>
      <p className="text-xs text-ink-soft">Nhớ ghi đúng nội dung chuyển khoản để shop đối soát nhanh nhé.</p>
    </div>
  );
}
