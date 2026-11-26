import { PageTitle } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { getAllConfigs } from "@/services/config";
import { SettingsForm } from "./settings-form";

const GROUP_LABEL: Record<string, string> = {
  store: "Cửa hàng",
  shipping: "Vận chuyển",
  payment: "Chuyển khoản (VietQR)",
  returns: "Đổi trả",
};

export default async function SettingsPage() {
  await requirePageRole("ADMIN");
  const rows = await getAllConfigs();
  const groups = Object.entries(
    rows.reduce<Record<string, typeof rows>>((acc, r) => {
      (acc[r.cfgGroup] ??= []).push(r);
      return acc;
    }, {}),
  ).map(([group, items]) => ({
    group,
    label: GROUP_LABEL[group] ?? group,
    items: items.map((i) => ({ key: i.cfgKey, value: i.configValue ?? "", type: i.valueType, description: i.description ?? i.cfgKey })),
  }));

  return (
    <>
      <PageTitle icon="settings" subtitle="Thông tin cửa hàng, vận chuyển, thanh toán và đổi trả">Cấu hình shop</PageTitle>
      <SettingsForm groups={groups} />
    </>
  );
}
