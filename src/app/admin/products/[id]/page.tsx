import { notFound } from "next/navigation";
import { ButtonLink, PageTitle } from "@/components/admin-ui";
import { requirePageRole } from "@/lib/auth";
import { adminGetProduct, adminListCategories } from "@/services/admin-catalog";
import { ProductForm } from "../product-form";

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  await requirePageRole("ADMIN");
  const productId = Number((await params).id);
  const [product, categories] = await Promise.all([
    Number.isInteger(productId) ? adminGetProduct(productId) : null,
    adminListCategories(),
  ]);
  if (!product) notFound();

  return (
    <>
      <PageTitle
        icon="tag"
        back={{ href: "/admin/products", label: "Sản phẩm" }}
        subtitle={<span className="font-mono">{product.sku}</span>}
        actions={<ButtonLink href={`/products/${product.slug}`} target="_blank" variant="secondary" icon="external">Xem trên cửa hàng</ButtonLink>}
      >
        {product.name}
      </PageTitle>
      <ProductForm
        productId={product.id}
        categories={categories.map((c) => ({ id: c.id, name: c.name, parentId: c.parentId }))}
        initial={{
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          shortDescription: product.shortDescription ?? "",
          description: product.description ?? "",
          materialAndCare: product.materialAndCare ?? "",
          sizeGuide: product.sizeGuide ?? "",
          brand: product.brand ?? "",
          price: product.price,
          salePrice: product.salePrice,
          costPrice: product.costPrice,
          stockQuantity: product.stockQuantity,
          minStockLevel: product.minStockLevel,
          categoryIds: [
            ...new Set([product.categoryId, ...product.categoryLinks.map((l) => l.categoryId)].filter((x): x is number => x != null)),
          ],
          isActive: product.isActive,
          isFeatured: product.isFeatured,
          isNew: product.isNew,
          images: product.images.map((i) => ({ imageUrl: i.imageUrl, isPrimary: i.isPrimary })),
          variants: product.variants
            .filter((v) => v.isActive)
            .map((v) => ({
              id: v.id,
              sku: v.sku,
              size: v.size ?? "",
              color: v.color ?? "",
              material: v.material ?? "",
              price: v.price,
              salePrice: v.salePrice,
              costPrice: v.costPrice,
              stockQuantity: v.stockQuantity,
              isActive: v.isActive,
            })),
        }}
      />
    </>
  );
}
