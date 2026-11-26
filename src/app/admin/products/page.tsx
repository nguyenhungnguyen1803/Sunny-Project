import Image from "next/image";
import Link from "next/link";
import { Badge, ButtonLink, DataTable, EmptyRow, IconLink, Pagination, PageTitle, SearchBox, Td, Tr, cn } from "@/components/admin-ui";
import { Icon } from "@/components/icons";
import { requirePageRole } from "@/lib/auth";
import { formatVnd } from "@/lib/format";
import { primaryImage } from "@/lib/pricing";
import { adminListProducts } from "@/services/admin-catalog";

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  await requirePageRole("ADMIN");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const page = Number(sp.page) || 1;
  const { rows, total, pageSize } = await adminListProducts({ search: q, page });
  const href = (p: number) => `/admin/products?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`;

  return (
    <>
      <PageTitle icon="tag" subtitle={`${total} sản phẩm`} actions={<ButtonLink href="/admin/products/new" icon="plus">Thêm sản phẩm</ButtonLink>}>
        Sản phẩm
      </PageTitle>
      <DataTable
        minWidth={820}
        toolbar={
          <>
            <SearchBox defaultValue={q} placeholder="Tìm theo tên hoặc SKU" />
            <span className="flex items-center gap-1.5 text-xs text-ink-soft"><Icon name="alert" size={14} className="text-warn" /> Tồn kho tô đỏ = dưới mức tối thiểu</span>
          </>
        }
        columns={[
          { label: "Sản phẩm" },
          { label: "SKU" },
          { label: "Giá bán", align: "right" },
          { label: "Tồn kho", align: "right" },
          { label: "Trạng thái" },
          { label: "", align: "right" },
        ]}
        footer={<Pagination page={page} pageSize={pageSize} total={total} href={href} />}
      >
        {rows.map((p) => {
          const img = primaryImage(p.images);
          const low = p.stockQuantity <= p.minStockLevel;
          return (
            <Tr key={p.id} muted={!p.isActive}>
              <Td>
                <Link href={`/admin/products/${p.id}`} className="group flex items-center gap-3">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {img ? <Image src={img} alt="" fill sizes="44px" className="object-cover" /> : <Icon name="image" size={18} className="absolute inset-0 m-auto text-ink-soft" />}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium group-hover:text-brand">{p.name}</span>
                    {p.variants.length > 0 && <span className="text-xs text-ink-soft">{p.variants.length} phân loại</span>}
                  </span>
                </Link>
              </Td>
              <Td className="font-mono text-xs text-ink/75">{p.sku}</Td>
              <Td align="right">
                {p.salePrice ? (
                  <>
                    <span className="font-medium text-brand">{formatVnd(p.salePrice)}</span>
                    <p className="text-xs text-ink-soft line-through">{formatVnd(p.price)}</p>
                  </>
                ) : (
                  <span className="font-medium">{formatVnd(p.price)}</span>
                )}
              </Td>
              <Td align="right">
                <span className={cn("inline-flex items-center gap-1", low && "font-semibold text-warn")}>
                  {low && <Icon name="alert" size={13} />}
                  {p.stockQuantity}
                </span>
              </Td>
              <Td>
                <div className="flex flex-wrap gap-1">
                  {p.isActive ? <Badge tone="good" dot>Đang bán</Badge> : <Badge tone="muted" dot>Ẩn</Badge>}
                  {p.isFeatured && <Badge tone="amber">Nổi bật</Badge>}
                  {p.isNew && <Badge tone="info">Mới</Badge>}
                </div>
              </Td>
              <Td align="right">
                <div className="flex justify-end gap-0.5">
                  <IconLink href={`/admin/products/${p.id}`} icon="edit" label="Sửa sản phẩm" />
                  <a href={`/products/${p.slug}`} target="_blank" title="Xem trên cửa hàng" aria-label="Xem trên cửa hàng" className="inline-flex size-8 items-center justify-center rounded-lg text-ink-soft transition hover:bg-brand/10 hover:text-brand">
                    <Icon name="external" size={17} />
                  </a>
                </div>
              </Td>
            </Tr>
          );
        })}
        {!rows.length && (
          <EmptyRow colSpan={6} icon="tag" action={!q && <ButtonLink href="/admin/products/new" icon="plus">Thêm sản phẩm đầu tiên</ButtonLink>}>
            {q ? `Không tìm thấy sản phẩm nào cho "${q}".` : "Chưa có sản phẩm."}
          </EmptyRow>
        )}
      </DataTable>
    </>
  );
}
