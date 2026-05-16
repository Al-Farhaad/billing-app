"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { shopkeeperSchema, type ShopkeeperInput } from "@/validations/shopkeeperSchema";
import type { ShopkeeperDTO } from "@/types";

interface ShopkeeperFormProps {
  shopkeeper?: ShopkeeperDTO | null;
  onSubmit: (values: ShopkeeperInput) => Promise<void>;
  submitting?: boolean;
}

export function ShopkeeperForm({ shopkeeper, onSubmit, submitting }: ShopkeeperFormProps) {
  const form = useForm<ShopkeeperInput>({
    resolver: zodResolver(shopkeeperSchema),
    defaultValues: {
      name: "",
      shopName: "",
      phone: "",
      address: "",
      email: "",
    },
  });

  useEffect(() => {
    form.reset({
      name: shopkeeper?.name ?? "",
      shopName: shopkeeper?.shopName ?? "",
      phone: shopkeeper?.phone ?? "",
      address: shopkeeper?.address ?? "",
      email: shopkeeper?.email ?? "",
    });
  }, [form, shopkeeper]);

  return (
    <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="shopName">Shop Name</Label>
          <Input id="shopName" {...form.register("shopName")} placeholder="Al-Rehman Mart" />
          <FieldError message={form.formState.errors.shopName?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="name">Owner Name</Label>
          <Input id="name" {...form.register("name")} placeholder="Abdul Rehman" />
          <FieldError message={form.formState.errors.name?.message} />
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" {...form.register("phone")} placeholder="0312-1111111" />
          <FieldError message={form.formState.errors.phone?.message} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...form.register("email")} placeholder="shop@example.com" />
          <FieldError message={form.formState.errors.email?.message} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="address">Address</Label>
        <Textarea id="address" {...form.register("address")} placeholder="Nazimabad, Karachi" />
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Saving..." : shopkeeper ? "Update Shopkeeper" : "Add Shopkeeper"}
        </Button>
      </div>
    </form>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-rose-600">{message}</p> : null;
}
