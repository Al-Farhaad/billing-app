"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import { Boxes, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { ProductForm } from "@/components/products/ProductForm";
import { ProductTable } from "@/components/products/ProductTable";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { useProducts } from "@/hooks/useProducts";
import type { ApiResponse, ProductCategory, ProductDTO } from "@/types";
import type { ProductInput } from "@/validations/productSchema";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<ProductCategory | "all">("all");
  const [includeInactive, setIncludeInactive] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);
  const [deleting, setDeleting] = useState<ProductDTO | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { products, loading, refetch } = useProducts({ category, includeInactive, limit: 200 });

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return products;
    return products.filter((product) =>
      `${product.name} ${product.brand ?? ""} ${product.category} ${product.customCategory ?? ""} ${product.size ?? ""} ${product.unit}`
        .toLowerCase()
        .includes(term),
    );
  }, [products, search]);

  async function saveProduct(values: ProductInput) {
    setSubmitting(true);
    try {
      if (editing) {
        await axios.put<ApiResponse<ProductDTO>>(`/api/products/${editing._id}`, values);
        toast.success("Product updated");
      } else {
        await axios.post<ApiResponse<ProductDTO>>("/api/products", values);
        toast.success("Product added");
      }
      setFormOpen(false);
      setEditing(null);
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save product");
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteProduct() {
    if (!deleting) return;
    try {
      await axios.delete(`/api/products/${deleting._id}`);
      toast.success("Product marked inactive");
      setDeleting(null);
      await refetch();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to delete product");
    }
  }

  return (
    <div className="space-y-6">
      <Header
        title="Products"
        breadcrumb="Manage dairy product catalogue and pricing"
        actions={
          <Button
            type="button"
            className="hidden sm:inline-flex"
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Add Product
          </Button>
        }
      />

      <div className="flex justify-end sm:hidden">
        <Button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Add Product
        </Button>
      </div>

      <Card className="rounded-full">
        <CardContent className="p-0">
          <div className="flex h-11 items-center gap-2 rounded-full border border-slate-200 bg-white px-3">
            <Search className="h-4 w-4 text-slate-400" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products, brand, or category"
              className="h-full rounded-full border-0 shadow-none focus-visible:ring-0"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0 lg:pb-0">
            {[{ label: "All", value: "all" as const }, ...PRODUCT_CATEGORIES].map((item) => (
              <Button
                key={item.value}
                type="button"
                variant={category === item.value ? "default" : "outline"}
                size="sm"
                className="shrink-0 text-xs sm:text-sm"
                onClick={() => setCategory(item.value)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <label className="hidden items-center gap-2 text-sm text-slate-600 lg:flex">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300"
              checked={includeInactive}
              onChange={(event) => setIncludeInactive(event.target.checked)}
            />
            Show inactive
          </label>
        </CardContent>
      </Card>

      <div className="flex justify-end lg:hidden">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300"
            checked={includeInactive}
            onChange={(event) => setIncludeInactive(event.target.checked)}
          />
          Show inactive
        </label>
      </div>

      <Card>
        <CardContent>
          {filteredProducts.length ? (
            <ProductTable
              products={filteredProducts}
              loading={loading}
              onEdit={(product) => {
                setEditing(product);
                setFormOpen(true);
              }}
              onDelete={setDeleting}
            />
          ) : (
            <EmptyState
              icon={Boxes}
              title="No products found"
              description="Add milk, yoghurt, ghee, butter, or other dairy products."
              actionLabel="Add Product"
              onAction={() => setFormOpen(true)}
            />
          )}
        </CardContent>
      </Card>

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing ? "Edit Product" : "Add Product"}</DialogTitle>
            <DialogDescription>Prices are stored in PKR and used as invoice defaults.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ProductForm product={editing} onSubmit={saveProduct} submitting={submitting} />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Mark product inactive?"
        description="Existing invoices stay intact, but this product will no longer appear in new invoice selectors."
        confirmLabel="Mark Inactive"
        onConfirm={deleteProduct}
      />
    </div>
  );
}
