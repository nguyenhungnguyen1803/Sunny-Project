import { PageTitle } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { adminListCategories } from "@/services/admin-catalog";
import { ProductForm } from "../product-form";

export default async function NewProductPage() {
  await requirePageRole("ADMIN");
  const categories = await adminListCategories();
  return (
    <>
      <PageTitle icon="plus" back={{ href: "/admin/products", label: "Sản phẩm" }}>Thêm sản phẩm</PageTitle>
      <ProductForm categories={categories.map((c) => ({ id: c.id, name: c.name, parentId: c.parentId }))} />
    </>
  );
}
