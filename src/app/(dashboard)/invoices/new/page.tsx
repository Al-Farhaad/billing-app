"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { InvoiceForm } from "@/components/invoices/InvoiceForm";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useProducts } from "@/hooks/useProducts";
import { useShopkeepers } from "@/hooks/useShopkeepers";
import type { InvoiceDTO } from "@/types";

export default function NewInvoicePage() {
  const router = useRouter();
  const { products, loading: productsLoading } = useProducts({ limit: 200 });
  const { shopkeepers, loading: shopkeepersLoading } = useShopkeepers({ limit: 100 });
  const loading = productsLoading || shopkeepersLoading;

  function handleCreated(invoice: InvoiceDTO) {
    router.push(`/invoices/${invoice._id}`);
  }

  return (
    <div className="space-y-6">
      <Header title="New Invoice" breadcrumb="Create a delivery invoice with products, payment, and PDF" />
      {loading ? (
        <Card>
          <CardContent className="space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </CardContent>
        </Card>
      ) : (
        <InvoiceForm products={products} shopkeepers={shopkeepers} onCreated={handleCreated} />
      )}
    </div>
  );
}
