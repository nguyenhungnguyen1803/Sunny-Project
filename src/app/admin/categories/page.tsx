import { PageTitle } from "@/components/ui";
import { requirePageRole } from "@/lib/auth";
import { adminListCategories } from "@/services/admin-catalog";
import { CategoryManager } from "./category-manager";

export default async function AdminCategoriesPage() {
  await requirePageRole("ADMIN");
  const categories = await adminListCategories();
  return (
    <>
      <PageTitle>Danh mục</PageTitle>
      <CategoryManager categories={categories} />
    </>
  );
}
