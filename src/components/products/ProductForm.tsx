"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { type Resolver, useForm, useWatch } from "react-hook-form";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { productSchema, type ProductInput } from "@/validations/productSchema";
import type { ProductDTO } from "@/types";

interface ProductFormProps {
  product?: ProductDTO | null;
  onSubmit: (values: ProductInput) => Promise<void>;
  submitting?: boolean;
}

export function ProductForm({ product, onSubmit, submitting }: ProductFormProps) {
  const form = useForm<ProductInput>({
    resolver: zodResolver(productSchema) as unknown as Resolver<ProductInput>,
    defaultValues: {
      name: "",
      brand: "",
      category: "milk",
      customCategory: "",
      size: "",
      price: 0,
      unit: "packet",
      stock: 0,
      isActive: true,
    },
  });

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        brand: product.brand ?? "",
        category: product.category,
        customCategory: product.customCategory ?? "",
        size: product.size ?? "",
        price: product.price,
        unit: product.unit,
        stock: product.stock,
        isActive: product.isActive,
      });
    } else {
      form.reset({
        name: "",
        brand: "",
        category: "milk",
        customCategory: "",
        size: "",
        price: 0,
        unit: "packet",
        stock: 0,
        isActive: true,
      });
    }
  }, [form, product]);

  const selectedCategory = useWatch({ control: form.control, name: "category" });

  return (
    <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-2">
        <Label htmlFor="name">Product Name</Label>
        <Input id="name" {...form.register("name")} placeholder="Milkpack 1 Litre" />
        <FieldError message={form.formState.errors.name?.message} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="brand">Brand</Label>
          <Input id="brand" {...form.register("brand")} placeholder="Milkpack" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <select
            id="category"
            className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm shadow-sm"
            {...form.register("category")}
          >
            {PRODUCT_CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedCategory === "other" ? (
        <div className="grid gap-2">
          <Label htmlFor="customCategory">Other Category</Label>
          <Input id="customCategory" {...form.register("customCategory")} placeholder="Cheese, cream, lassi..." />
          <FieldError message={form.formState.errors.customCategory?.message} />
        </div>
      ) : null}

      <div className="grid gap-4 md:grid-cols-4">
        <div className="grid gap-2">
          <Label htmlFor="size">Size</Label>
          <Input id="size" {...form.register("size")} placeholder="500ml" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="price">Price</Label>
          <Input id="price" type="number" step="0.01" {...form.register("price")} />
          <FieldError message={form.formState.errors.price?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="unit">Unit</Label>
          <Input id="unit" {...form.register("unit")} placeholder="packet" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" type="number" {...form.register("stock")} />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" className="h-4 w-4 rounded border-slate-300" {...form.register("isActive")} />
        Active product
      </label>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : product ? "Update Product" : "Add Product"}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-rose-600">{message}</p> : null;
}
