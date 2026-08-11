"use client";

import { useAdmin } from "../AdminContext";
import ProductsView from "../components/ProductsView";

export default function AdminCatalogPage() {
  const admin = useAdmin();

  return (
    <ProductsView
      products={admin.products}
      onOpenAddProduct={() => {
        admin.setEditingProductId(null);
        admin.setEditingProductData(null);
        admin.setShowProductModal(true);
      }}
      onOpenEditProduct={(prod) => {
        admin.setEditingProductId(prod.id);
        admin.setEditingProductData(prod);
        admin.setShowProductModal(true);
      }}
      onDeleteProduct={admin.handleDeleteProduct}
      isDarkMode={admin.isDarkMode}
    />
  );
}
