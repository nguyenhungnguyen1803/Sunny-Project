import { Button, Input, PageTitle } from "@/components/ui";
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
      <PageTitle>Voucher</PageTitle>
      <form className="mb-4 flex max-w-md gap-2">
        <Input name="q" defaultValue={search} placeholder="Mã hoặc mô tả" />
        <Button type="submit" variant="secondary">Tìm</Button>
      </form>
      <VoucherManager vouchers={vouchers} />
    </>
  );
}
