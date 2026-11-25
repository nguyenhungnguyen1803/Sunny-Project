import Image from "next/image";
import Link from "next/link";
import { Badge, Button, Card, Input, PageTitle, cn } from "@/components/ui";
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
  const pages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <>
      <PageTitle actions={<Link href="/admin/products/new" className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark">+ Thêm sản phẩm</Link>}>
        Sản phẩm <span className="text-base font-normal text-zinc-500">({total})</span>
      </PageTitle>
      <form className="mb-4 flex max-w-md gap-2">
        <Input name="q" defaultValue={q} placeholder="Tên hoặc SKU" />
        <Button type="submit" variant="secondary">Tìm</Button>
      </form>
      <Card className="overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs uppercase text-zinc-500">
            <tr>
              <th className="px-4 py-3">Sản phẩm</th>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3 text-right">Giá</th>
              <th className="px-4 py-3 text-right">Tồn kho</th>
              <th className="px-4 py-3">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {rows.map((p) => {
              const img = primaryImage(p.images);
              const low = p.stockQuantity <= p.minStockLevel;
              return (
                <tr key={p.id} className="hover:bg-zinc-50">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${p.id}`} className="flex items-center gap-3 hover:text-brand">
                      <span className="relative size-10 shrink-0 overflow-hidden rounded bg-zinc-100">
                        {img && <Image src={img} alt="" fill sizes="40px" className="object-cover" />}
                      </span>
                      <span>{p.name}{p.variants.length > 0 && <span className="ml-1 text-xs text-zinc-500">({p.variants.length} phân loại)</span>}</span>
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{p.sku}</td>
                  <td className="px-4 py-3 text-right tabular-nums">
                    {p.salePrice ? <><span>{formatVnd(p.salePrice)}</span><br /><span className="text-xs text-zinc-400 line-through">{formatVnd(p.price)}</span></> : formatVnd(p.price)}
                  </td>
                  <td className={cn("px-4 py-3 text-right tabular-nums", low && "font-semibold text-red-600")}>{p.stockQuantity}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      <Badge className={p.isActive ? "bg-green-100 text-green-800" : "bg-zinc-200 text-zinc-600"}>{p.isActive ? "Đang bán" : "Ẩn"}</Badge>
                      {p.isFeatured && <Badge className="bg-amber-100 text-amber-800">Nổi bật</Badge>}
                      {p.isNew && <Badge className="bg-blue-100 text-blue-800">Mới</Badge>}
                    </div>
                  </td>
                </tr>
              );
            })}
            {!rows.length && <tr><td colSpan={5} className="px-4 py-10 text-center text-zinc-500">Chưa có sản phẩm.</td></tr>}
          </tbody>
        </table>
      </Card>
      {pages > 1 && (
        <div className="mt-4 flex justify-center gap-2 text-sm">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/admin/products?${new URLSearchParams({ ...(q && { q }), page: String(p) })}`} className={cn("rounded px-3 py-1", p === page ? "bg-brand text-white" : "bg-white hover:bg-zinc-100")}>{p}</Link>
          ))}
        </div>
      )}
    </>
  );
}
