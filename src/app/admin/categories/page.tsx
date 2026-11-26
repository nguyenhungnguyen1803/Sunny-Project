import { PageTitle } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { adminListCategories } from "@/services/admin-catalog";
import { CategoryManager } from "./category-manager";

export default async function AdminCategoriesPage() {
  await requirePageRole("ADMIN");
  const categories = await adminListCategories();
  return (
    <>
      <PageTitle icon="list" subtitle="Nhóm sản phẩm hiển thị trên menu cửa hàng">Danh mục</PageTitle>
      <CategoryManager categories={categories} />
    </>
  );
}
