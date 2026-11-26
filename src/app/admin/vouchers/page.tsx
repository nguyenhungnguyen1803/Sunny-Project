import { PageTitle } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { adminListVouchers } from "@/services/voucher";
import { VoucherManager } from "./voucher-manager";

export default async function AdminVouchersPage({ searchParams }: PageProps<"/admin/vouchers">) {
  await requirePageRole("ADMIN");
  const { q } = await searchParams;
  const search = typeof q === "string" ? q : "";
  const vouchers = await adminListVouchers(search);
  return (
    <>
      <PageTitle icon="ticket" subtitle="Tạo và theo dõi các chương trình giảm giá">Mã giảm giá</PageTitle>
      <VoucherManager vouchers={vouchers} search={search} />
    </>
  );
}
