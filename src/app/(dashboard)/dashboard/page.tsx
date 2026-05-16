"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { Boxes, FileText, IndianRupee, Layers3, Plus, Store, Users } from "lucide-react";
import { toast } from "sonner";
import { Header } from "@/components/layout/Header";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { InvoiceTable } from "@/components/invoices/InvoiceTable";
import { ProductForm } from "@/components/products/ProductForm";
import { ShopkeeperForm } from "@/components/shopkeepers/ShopkeeperForm";
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { useProducts } from "@/hooks/useProducts";
import { useShopkeepers } from "@/hooks/useShopkeepers";
import { formatCurrency } from "@/lib/utils";
import type { ApiResponse, DashboardStats, ProductDTO, ShopkeeperDTO, UserSummary } from "@/types";
import type { ProductInput } from "@/validations/productSchema";
import type { ShopkeeperInput } from "@/validations/shopkeeperSchema";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeForm, setActiveForm] = useState<"invoice" | "shopkeeper" | "product" | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { products, refetch: refetchProducts } = useProducts({ limit: 200 });
  const { shopkeepers, refetch: refetchShopkeepers } = useShopkeepers({ limit: 100 });

  const loadStats = useCallback(async () => {
    try {
      const response = await axios.get<ApiResponse<DashboardStats>>("/api/dashboard/stats");
      if (!response.data.success || !response.data.data) throw new Error(response.data.error ?? "Failed");
      setStats(response.data.data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  const user: UserSummary | null = session?.user
    ? {
        id: session.user.id,
        name: session.user.name ?? "Farhaad Khan",
        email: session.user.email ?? "admin@miladbdairy.com",
        role: session.user.role,
        businessName: session.user.businessName,
        businessAddress: session.user.businessAddress,
        businessPhone: session.user.businessPhone,
        businessLogo: session.user.businessLogo,
      }
    : null;

  async function handleInvoiceCreated() {
    setActiveForm(null);
    await loadStats();
  }

  async function saveShopkeeper(values: ShopkeeperInput) {
    setSubmitting(true);
    try {
      const response = await axios.post<ApiResponse<ShopkeeperDTO>>("/api/shopkeepers", values);
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to save shopkeeper");
      }
      toast.success("Shopkeeper added");
      setActiveForm(null);
      await refetchShopkeepers();
      await loadStats();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save shopkeeper");
    } finally {
      setSubmitting(false);
    }
  }

  async function saveProduct(values: ProductInput) {
    setSubmitting(true);
    try {
      const response = await axios.post<ApiResponse<ProductDTO>>("/api/products", values);
      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to save product");
      }
      toast.success("Product added");
      setActiveForm(null);
      await refetchProducts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to save product");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <Header
        title="Dashboard"
        breadcrumb="Overview of invoices, payments, and shopkeepers"
        user={user}
        actions={
          <div className="flex flex-nowrap gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 min-w-10 px-2 sm:px-3"
              onClick={() => setActiveForm("invoice")}
              aria-label="New Invoice"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span className="hidden whitespace-nowrap md:inline">New Invoice</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 min-w-10 px-2 sm:px-3"
              onClick={() => setActiveForm("shopkeeper")}
              aria-label="Add Shopkeeper"
            >
              <Store className="h-4 w-4 shrink-0" />
              <span className="hidden whitespace-nowrap md:inline">Add Shopkeeper</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="h-10 min-w-10 px-2 sm:px-3"
              onClick={() => setActiveForm("product")}
              aria-label="Add Product"
            >
              <Boxes className="h-4 w-4 shrink-0" />
              <span className="hidden whitespace-nowrap md:inline">Add Product</span>
            </Button>
          </div>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <StatsCard
          title="Total Invoices"
          value={loading ? "..." : String(stats?.totalInvoices ?? 0)}
          icon={FileText}
          tone="green"
        />
        <StatsCard
          title="Total Revenue"
          value={loading ? "..." : formatCurrency(stats?.totalRevenue ?? 0)}
          icon={IndianRupee}
          tone="blue"
        />
        <StatsCard
          title="Paid"
          value={loading ? "..." : formatCurrency(stats?.totalPaid ?? 0)}
          icon={Layers3}
          tone="violet"
        />
        <StatsCard
          title="Outstanding"
          value={loading ? "..." : formatCurrency(stats?.totalPending ?? 0)}
          icon={Users}
          tone="rose"
        />
      </section>

      <section className="grid min-w-0 gap-6 2xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Recent Invoices</CardTitle>
          </CardHeader>
          <CardContent>
            {stats?.recentInvoices?.length ? (
              <InvoiceTable invoices={stats.recentInvoices} loading={loading} />
            ) : (
              <EmptyState
                icon={FileText}
                title="No invoices yet"
                description="Start by creating your first invoice for a shopkeeper."
                actionLabel="Create Invoice"
                onAction={() => setActiveForm("invoice")}
              />
            )}
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Top Outstanding</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {(stats?.topShopkeepersByDue ?? []).map((shopkeeper) => (
              <div key={shopkeeper._id} className="rounded-lg border border-slate-200 p-3">
                <p className="font-medium text-slate-950">{shopkeeper.shopName}</p>
                <p className="text-sm text-slate-500">{shopkeeper.name}</p>
                <p className="mt-2 text-sm font-semibold text-rose-700">{formatCurrency(shopkeeper.totalDue)}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <Dialog open={activeForm === "invoice"} onOpenChange={(open) => setActiveForm(open ? "invoice" : null)}>
        <DialogContent className="w-[min(96vw,72rem)]">
          <DialogHeader>
            <DialogTitle>New Invoice</DialogTitle>
            <DialogDescription>Create a delivery invoice with products, payment, and PDF.</DialogDescription>
          </DialogHeader>
          <DialogBody className="max-h-[calc(100vh-9rem)] overflow-y-auto p-4 md:p-5">
            <InvoiceForm
              products={products}
              shopkeepers={shopkeepers}
              business={user}
              onCreated={handleInvoiceCreated}
            />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <Dialog open={activeForm === "shopkeeper"} onOpenChange={(open) => setActiveForm(open ? "shopkeeper" : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Shopkeeper</DialogTitle>
            <DialogDescription>Keep shopkeeper contact and billing details up to date.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ShopkeeperForm onSubmit={saveShopkeeper} submitting={submitting} />
          </DialogBody>
        </DialogContent>
      </Dialog>

      <Dialog open={activeForm === "product"} onOpenChange={(open) => setActiveForm(open ? "product" : null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Product</DialogTitle>
            <DialogDescription>Prices are stored in PKR and used as invoice defaults.</DialogDescription>
          </DialogHeader>
          <DialogBody>
            <ProductForm onSubmit={saveProduct} submitting={submitting} />
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  );
}
