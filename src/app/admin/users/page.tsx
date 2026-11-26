import type { Metadata } from "next";
import { Avatar, Badge, DataTable, EmptyRow, FilterTabs, Pagination, PageTitle, SearchBox, StatCard, Td, Tr } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { requirePageRole, type Role } from "@/lib/auth";
import { formatDateTime, formatVnd } from "@/lib/format";
import { adminListUsers } from "@/services/admin-user";
import { LockButton, RolePicker } from "./user-actions";

export const metadata: Metadata = { title: "Người dùng" };

const ROLES: { key: Role; label: string }[] = [
  { key: "CUSTOMER", label: "Khách hàng" },
  { key: "STAFF", label: "Nhân viên" },
  { key: "ADMIN", label: "Quản trị viên" },
];

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const me = await requirePageRole("ADMIN");
  const sp = await searchParams;
  const role = ROLES.find((r) => r.key === sp.role)?.key;
  const status = sp.status === "active" || sp.status === "locked" ? sp.status : undefined;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const { rows, total, pageSize, countByRole, locked } = await adminListUsers({ role, status, search: q, page });
  const all = Object.values(countByRole).reduce((s, n) => s + (n ?? 0), 0);

  const href = (p: Record<string, string | number | undefined>) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries({ role, status, q: q || undefined, ...p })) if (v) u.set(k, String(v));
    const s = u.toString();
    return s ? `/admin/users?${s}` : "/admin/users";
  };

  return (
    <>
      <PageTitle icon="users" subtitle="Tài khoản khách hàng, nhân viên và quản trị viên">Người dùng</PageTitle>

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard icon="users" label="Tổng tài khoản" value={all} href="/admin/users" />
        <StatCard icon="user" label="Khách hàng" value={countByRole.CUSTOMER ?? 0} href="/admin/users?role=CUSTOMER" />
        <StatCard icon="shield" label="Nhân viên & quản trị" value={(countByRole.STAFF ?? 0) + (countByRole.ADMIN ?? 0)} href="/admin/users?role=STAFF" />
        <StatCard icon="ban" label="Đang bị khoá" value={locked} href="/admin/users?status=locked" tone={locked ? "warn" : "default"} />
      </div>

      <DataTable
        minWidth={940}
        toolbar={
          <>
            <FilterTabs
              items={[
                { href: href({ role: undefined, status: undefined, page: undefined }), label: "Tất cả", active: !role && !status, count: all },
                ...ROLES.map((r) => ({ href: href({ role: r.key, status: undefined, page: undefined }), label: r.label, active: role === r.key && !status, count: countByRole[r.key] ?? 0 })),
                { href: href({ role: undefined, status: "locked", page: undefined }), label: "Bị khoá", active: status === "locked", count: locked },
              ]}
            />
            <SearchBox defaultValue={q} placeholder="Tên, email hoặc số điện thoại" keep={{ role, status }} />
          </>
        }
        columns={[
          { label: "Người dùng" },
          { label: "Số điện thoại" },
          { label: "Vai trò" },
          { label: "Đơn hàng", align: "right" },
          { label: "Đã chi tiêu", align: "right" },
          { label: "Ngày tham gia" },
          { label: "Trạng thái" },
          { label: "", align: "right" },
        ]}
        footer={<Pagination page={page} pageSize={pageSize} total={total} href={(p) => href({ page: p })} />}
      >
        {rows.map((u) => {
          const name = [u.lastName, u.firstName].filter(Boolean).join(" ") || "—";
          const self = u.id === me.id;
          return (
            <Tr key={u.id} muted={!u.isActive}>
              <Td>
                <div className="flex items-center gap-3">
                  <Avatar name={name === "—" ? u.email : name} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {name}
                      {self && <span className="ml-1.5 text-xs font-normal text-brand">(bạn)</span>}
                    </p>
                    <p className="truncate text-xs text-ink-soft">{u.email}</p>
                  </div>
                </div>
              </Td>
              <Td className="text-ink/80">{u.phone || <span className="text-ink-soft">—</span>}</Td>
              <Td>
                <RolePicker userId={u.id} role={u.role} disabled={self} />
              </Td>
              <Td align="right">{u.orderCount}</Td>
              <Td align="right">{u.spent ? formatVnd(u.spent) : <span className="text-ink-soft">—</span>}</Td>
              <Td className="whitespace-nowrap text-ink/75">
                {formatDateTime(u.createdAt)}
                {u.lastLoginAt && (
                  <p className="flex items-center gap-1 text-xs text-ink-soft"><Icon name="clock" size={12} /> {formatDateTime(u.lastLoginAt)}</p>
                )}
              </Td>
              <Td>{u.isActive ? <Badge tone="good" dot>Hoạt động</Badge> : <Badge tone="warn" dot>Đã khoá</Badge>}</Td>
              <Td align="right">
                <LockButton userId={u.id} isActive={u.isActive} name={name === "—" ? u.email : name} disabled={self} />
              </Td>
            </Tr>
          );
        })}
        {!rows.length && <EmptyRow colSpan={8} icon="users">Không tìm thấy người dùng nào.</EmptyRow>}
      </DataTable>
    </>
  );
}
